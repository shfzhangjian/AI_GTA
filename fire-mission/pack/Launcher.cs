using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("火线支援")]
[assembly: AssemblyProduct("火线支援 · FIRE MISSION")]
[assembly: AssemblyDescription("离线版 3D 战场模拟")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Launcher
{
    // Nothing is extracted to disk. All responses use this read-only snapshot.
    private static readonly Dictionary<string, byte[]> Files =
        new Dictionary<string, byte[]>(StringComparer.Ordinal);
    private const int IdleSeconds = 120;
    private static string host;
    private static long lastRequest;
    private static int clients;
    private static readonly byte[] Empty = new byte[0];

    private static void ReadBundle()
    {
        using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("firewatch.zip"))
        using (ZipArchive archive = new ZipArchive(stream, ZipArchiveMode.Read, false, Encoding.UTF8))
        {
            foreach (ZipArchiveEntry file in archive.Entries)
            {
                if (String.IsNullOrEmpty(file.Name)) continue;
                using (Stream data = file.Open())
                using (BinaryReader reader = new BinaryReader(data))
                {
                    byte[] asset = reader.ReadBytes(checked((int)file.Length));
                    if (asset.Length != file.Length) throw new InvalidDataException("资源不完整：" + file.Name);
                    Files.Add("/" + file.FullName.Replace('\\', '/'), asset);
                }
            }
        }
        if (!Files.ContainsKey("/index.html")) throw new InvalidDataException("缺少游戏入口文件。");
    }

    [STAThread]
    private static void Main(string[] args)
    {
        TcpListener listener = null;
        try
        {
            ReadBundle();
            listener = new TcpListener(IPAddress.Loopback, 0);
            listener.ExclusiveAddressUse = true;
            listener.Start(32);
            host = listener.LocalEndpoint.ToString();
            string url = "http://" + host + "/" + (Array.IndexOf(args,"--chosin")>=0 ? "#chosin" : "");
            Interlocked.Exchange(ref lastRequest, Stopwatch.GetTimestamp());
            if (Array.IndexOf(args,"--server-only")<0)
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });

            Serve(listener, IdleSeconds);
        }
        catch (Exception ex)
        {
            MessageBox.Show("游戏启动失败。请检查默认浏览器设置和游戏文件是否完整。\r\n\r\n" + ex.Message,
                            "火线支援", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
        finally { if (listener != null) listener.Stop(); }
    }

    // Tabs send /pulse every 30 seconds. Allow time for background timer throttling.
    private static void Serve(TcpListener listener, int idleSeconds)
    {
        while (Stopwatch.GetTimestamp() - Interlocked.Read(ref lastRequest) < Stopwatch.Frequency * idleSeconds)
        {
            if (!listener.Server.Poll(500000, SelectMode.SelectRead)) continue;
            TcpClient client = listener.AcceptTcpClient();
            if (Interlocked.Increment(ref clients) <= 32)
                ThreadPool.QueueUserWorkItem(Respond, client);
            else
            {
                Interlocked.Decrement(ref clients);
                client.Close();
            }
        }
    }

    private static void Respond(object state)
    {
        try
        {
            using (TcpClient client = (TcpClient)state)
            {
                client.ReceiveTimeout = 5000;
                client.SendTimeout = 20000;
                client.NoDelay = true;
                using (NetworkStream stream = client.GetStream())
                {
                    // Bound header memory, even for a stalled or malformed local request.
                    byte[] buffer = new byte[32768];
                    int used = 0, end = -1;
                    while (end < 0 && used < buffer.Length)
                    {
                        int count = stream.Read(buffer, used, buffer.Length - used);
                        if (count == 0) return;
                        int from = Math.Max(0, used - 3);
                        used += count;
                        for (int i = from; i + 3 < used; ++i)
                        {
                            if (buffer[i] == 13 && buffer[i+1] == 10 && buffer[i+2] == 13 && buffer[i+3] == 10)
                            { end = i; break; }
                        }
                    }
                    if (end < 0) return;
                    string[] headers = Encoding.UTF8.GetString(buffer, 0, end).Split(new string[] { "\r\n" }, StringSplitOptions.None);
                    string[] request = headers[0].Split(' ');
                    if (request.Length != 3 || !request[1].StartsWith("/", StringComparison.Ordinal)) return;
                    string requestedHost = null, range = null;
                    for (int i = 1; i < headers.Length; ++i)
                    {
                        int split = headers[i].IndexOf(':');
                        if (split < 1) continue;
                        string key = headers[i].Substring(0, split);
                        string value = headers[i].Substring(split+1).Trim();
                        if (key.Equals("Host", StringComparison.OrdinalIgnoreCase)) requestedHost = value;
                        if (key.Equals("Range", StringComparison.OrdinalIgnoreCase)) range = value;
                    }
                    if (requestedHost != host) { Send(stream, "403 Forbidden"); return; }
                    string path = Uri.UnescapeDataString(request[1].Split('?')[0]);
                    if (path == "/") path = "/index.html";
                    string method = request[0];
                    bool pulse = path == "/pulse";
                    if (method != "GET" && method != "HEAD" && !(pulse && method == "POST"))
                    { Send(stream, "405 Method Not Allowed"); return; }
                    byte[] bytes = Empty;
                    if (!pulse && !Files.TryGetValue(path, out bytes))
                    { Send(stream, "404 Not Found"); return; }
                    Interlocked.Exchange(ref lastRequest, Stopwatch.GetTimestamp());
                    if (pulse) { Send(stream, "204 No Content"); return; }

                    int first = 0, last = bytes.Length - 1;
                    string status = "200 OK", extra = "";
                    if (range != null && range.StartsWith("bytes=", StringComparison.OrdinalIgnoreCase) && range.IndexOf(',') < 0)
                    {
                        if (!ParseRange(range.Substring(6), bytes.Length, out first, out last))
                        {
                            Send(stream, "416 Range Not Satisfiable", "Content-Range: bytes */" + bytes.Length + "\r\n");
                            return;
                        }
                        status = "206 Partial Content";
                        extra = "Content-Range: bytes " + first + "-" + last + "/" + bytes.Length + "\r\n";
                    }
                    int length = last - first + 1;
                    Send(stream, status, extra, length, ContentType(path));
                    if (method != "HEAD" && length > 0) stream.Write(bytes, first, length);
                }
            }
        }
        catch (IOException) { } // Closing, seeking, and reloading the tab may cancel a transfer.
        catch (SocketException) { }
        catch (UriFormatException) { }
        catch (ArgumentException) { }
        finally { Interlocked.Decrement(ref clients); }
    }

    private static bool ParseRange(string value, int size, out int first, out int last)
    {
        first = 0;
        last = size - 1;
        if (size == 0) return false;
        string[] pair = value.Split('-');
        if (pair.Length != 2) return false;
        if (pair[0].Length == 0)
        {
            int suffix;
            if (!Int32.TryParse(pair[1], NumberStyles.None, CultureInfo.InvariantCulture, out suffix) || suffix == 0) return false;
            first = Math.Max(0, size - suffix);
        }
        else
        {
            if (!Int32.TryParse(pair[0], NumberStyles.None, CultureInfo.InvariantCulture, out first)) return false;
            if (pair[1].Length > 0 && !Int32.TryParse(pair[1], NumberStyles.None, CultureInfo.InvariantCulture, out last)) return false;
            last = Math.Min(last, size - 1);
        }
        return first <= last;
    }

    private static void Send(Stream stream, string status, string extra = "", int length = 0, string mime = "text/plain; charset=utf-8")
    {
        string header = "HTTP/1.1 " + status + "\r\nConnection: close\r\nCache-Control: no-store\r\n" +
            "X-Content-Type-Options: nosniff\r\nCross-Origin-Resource-Policy: same-origin\r\n" +
            (status == "204 No Content" ? "" : "Content-Type: " + mime + "\r\nAccept-Ranges: bytes\r\nContent-Length: " + length + "\r\n") +
            extra + "\r\n";
        byte[] bytes = Encoding.ASCII.GetBytes(header);
        stream.Write(bytes, 0, bytes.Length);
    }

    private static string ContentType(string path)
    {
        switch (Path.GetExtension(path).ToLowerInvariant())
        {
            case ".html": return "text/html; charset=utf-8";
            case ".js": case ".mjs": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".txt": return "text/plain; charset=utf-8";
            case ".json": case ".map": return "application/json; charset=utf-8";
            case ".wasm": return "application/wasm";
            case ".glb": return "model/gltf-binary";
            case ".gltf": return "model/gltf+json";
            case ".png": return "image/png";
            case ".jpg": case ".jpeg": return "image/jpeg";
            case ".webp": return "image/webp";
            case ".avif": return "image/avif";
            case ".svg": return "image/svg+xml";
            case ".ico": return "image/x-icon";
            case ".hdr": return "image/vnd.radiance";
            case ".mp3": return "audio/mpeg";
            case ".wav": return "audio/wav";
            case ".ogg": return "audio/ogg";
            case ".mp4": return "video/mp4";
            case ".webm": return "video/webm";
            case ".woff2": return "font/woff2";
            case ".woff": return "font/woff";
            case ".ttf": return "font/ttf";
            default: return "application/octet-stream";
        }
    }
}
