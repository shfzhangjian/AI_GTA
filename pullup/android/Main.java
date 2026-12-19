package com.yinli.pullup;
import android.app.*;import android.os.*;import android.content.*;import android.content.pm.PackageManager;
import android.graphics.*;import android.net.Uri;import android.webkit.*;import android.view.*;import android.widget.*;
import android.hardware.*;import android.speech.tts.TextToSpeech;
import java.util.*;import java.net.*;import java.io.*;import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
public final class Main extends Activity implements SensorEventListener {
 WebView web; PermissionRequest waiting; SensorManager sm; Sensor accel; long last;
 TextToSpeech tts; boolean talking=false,foreground=true;
 SharedPreferences prefs;
 static final String origin="https://appassets.androidplatform.net";
 static final String defaultIp="";
 @Override public void onCreate(Bundle state){
  super.onCreate(state);prefs=getSharedPreferences("local",MODE_PRIVATE);
  sm=(SensorManager)getSystemService(SENSOR_SERVICE);accel=sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
  tts=new TextToSpeech(this,res->{if(res==TextToSpeech.SUCCESS){tts.setLanguage(Locale.SIMPLIFIED_CHINESE);talking=true;}});
  web=new WebView(this);FrameLayout frame=new FrameLayout(this);frame.addView(web);
  frame.setBackgroundColor(Color.rgb(241,245,254));frame.setOnApplyWindowInsetsListener((v,in)->{v.setPadding(in.getSystemWindowInsetLeft(),in.getSystemWindowInsetTop(),in.getSystemWindowInsetRight(),in.getSystemWindowInsetBottom());return in.consumeSystemWindowInsets();});
  setContentView(frame);
  WebSettings w=web.getSettings();w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);
  w.setAllowFileAccess(false);w.setAllowContentAccess(false);w.setMediaPlaybackRequiresUserGesture(false);
  web.addJavascriptInterface(new Bridge(),"PullUpNative");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
    Uri u=req.getUrl();
    if(req.hasGesture()&&"https".equals(u.getScheme())&&Arrays.asList("www.mayoclinic.org","www.healthychildren.org").contains(u.getHost())){
     try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}
    }
    return true;
   }
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    Uri u=req.getUrl();String path=u.getPath();
    if(path!=null&&u.toString().startsWith(origin+"/")&&path.matches("/(index[.]html|ar/vision[.]js|ar/pose[.]task|ar/wasm/vision_wasm(_nosimd)?_internal[.](wasm|js))")){
     try{
      String type=path.endsWith("html")?"text/html":path.endsWith("wasm")?"application/wasm":path.endsWith("js")?"application/javascript":"application/octet-stream";
      return new WebResourceResponse(type,type.startsWith("text")||type.endsWith("javascript")?"UTF-8":null,getAssets().open(path.substring(1)));
     }catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public void onPermissionRequest(PermissionRequest r){
    if(!foreground||!origin.equals(r.getOrigin().toString().replaceAll("/$",""))||!Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){r.deny();return;}
    if(checkSelfPermission("android.permission.CAMERA")==PackageManager.PERMISSION_GRANTED)grant(r);
    else{waiting=r;requestPermissions(new String[]{"android.permission.CAMERA"},18);}
   }
   public void onPermissionRequestCanceled(PermissionRequest r){if(waiting==r)waiting=null;}
  });
  web.loadUrl(origin+"/index.html");
 }
 void grant(PermissionRequest r){r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});}
 public void onRequestPermissionsResult(int req,String[] ps,int[] res){
  super.onRequestPermissionsResult(req,ps,res);
  if(req==18&&waiting!=null){if(res.length>0&&res[0]==PackageManager.PERMISSION_GRANTED)grant(waiting);else waiting.deny();waiting=null;}
 }
 public final class Bridge{
  @JavascriptInterface public boolean watch(boolean active){
   sm.unregisterListener(Main.this);
   return active&&accel!=null&&foreground&&sm.registerListener(Main.this,accel,SensorManager.SENSOR_DELAY_GAME);
  }
  @JavascriptInterface public void screen(boolean on){runOnUiThread(()->web.setKeepScreenOn(on));}
  @JavascriptInterface public void say(String text){
   if(talking&&text.length()<150){if(text.isEmpty())tts.stop();else tts.speak(text,TextToSpeech.QUEUE_FLUSH,null,"guide");}
  }
  @JavascriptInterface public boolean enabled(){return prefs.contains("host");}
  @JavascriptInterface public void connect(){
   runOnUiThread(()->{
    EditText ip=new EditText(Main.this);ip.setText(prefs.getString("host",defaultIp));ip.setSingleLine();
    new AlertDialog.Builder(Main.this).setTitle("连接局域网服务器").setMessage("仅在可信网络使用。通过 HTTP 明文同步训练记录和音游分数，不发送画面、动作数据或体感评分。输入电脑的局域网 IPv4 地址。").setView(ip)
     .setPositiveButton("连接",(d,i)->{
       String h=ip.getText().toString().trim();
       if(!h.matches("(10[.]|192[.]168[.]|172[.](1[6-9]|2[0-9]|3[01])[.])[0-9.]+")||h.split("[.]",-1).length!=4){bad();return;}
       for(String part:h.split("[.]"))if(!part.matches("0|[1-9][0-9]{0,2}")||Integer.parseInt(part)>255){bad();return;}
       prefs.edit().putString("host",h).apply();web.reload();
     }).setNeutralButton("单机使用",(d,i)->{prefs.edit().remove("host").apply();web.reload();}).setNegativeButton("取消",null).show();
   });
  }
  void bad(){Toast.makeText(Main.this,"请输入正确的内网地址",Toast.LENGTH_LONG).show();}
  @JavascriptInterface public void sync(int id,String body){
   String host=prefs.getString("host","");
   if(host.isEmpty()||body.length()>350000)return;
   new Thread(()->{
    String reply="";HttpURLConnection c=null;
    try{
     String base="http://"+host+":8316";
     c=(HttpURLConnection)new URL(base+"/api/sync").openConnection();
     c.setConnectTimeout(2400);c.setReadTimeout(2800);c.setInstanceFollowRedirects(false);c.setDoOutput(true);
     c.setRequestMethod("POST");c.setRequestProperty("Content-Type","application/json");c.setRequestProperty("Origin",base);
     c.setRequestProperty("Cookie",prefs.getString("session"+host,""));
     try(OutputStream out=c.getOutputStream()){out.write(body.getBytes(StandardCharsets.UTF_8));}
     if(c.getResponseCode()==200){
      String cookie=c.getHeaderField("Set-Cookie");
      if(cookie!=null&&cookie.matches("pullup=[a-zA-Z0-9_-]+;.*"))prefs.edit().putString("session"+host,cookie.split(";")[0]).apply();
      try(InputStream input=c.getInputStream();ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
       byte[] buf=new byte[8192];int n;
       while((n=input.read(buf))>0){bytes.write(buf,0,n);if(bytes.size()>600000)throw new IOException();}
       reply=bytes.toString("UTF-8");
      }
     }
    }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
    String js="window.nativeReply&&nativeReply("+id+","+JSONObject.quote(reply)+")";runOnUiThread(()->web.evaluateJavascript(js,null));
   }).start();
  }
 }
 public void onSensorChanged(SensorEvent e){
  if(!foreground||e.timestamp-last<30000000)return;
  last=e.timestamp;float[] a=e.values;
  web.evaluateJavascript("phoneGravity("+a[0]+","+a[1]+","+a[2]+")",null);
 }
 public void onAccuracyChanged(Sensor s,int a){}
 protected void onPause(){foreground=false;sm.unregisterListener(this);if(talking)tts.stop();web.evaluateJavascript("if(run)pauseRun();quiet();stopMusic()",null);web.onPause();super.onPause();}
 protected void onResume(){super.onResume();foreground=true;web.onResume();}
 protected void onDestroy(){sm.unregisterListener(this);if(tts!=null)tts.shutdown();web.destroy();super.onDestroy();}
 public void onBackPressed(){web.evaluateJavascript("if(run)pauseRun();else if(pop.open)closePop();else if(game)endGame(false);else if(view==='review'){}else if(view!=='home')render('home');else 'exit'",r->{if("\"exit\"".equals(r))finish();});}
}
