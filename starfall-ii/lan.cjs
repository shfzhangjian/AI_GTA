/* Copyright (c) 2011 Einar Otto Stangvik <einaros@gmail.com>
Copyright (c) 2013 Arnout Kazemier and contributors
Copyright (c) 2016 Luigi Pinca and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from2, except, desc) => {
  if (from2 && typeof from2 === "object" || typeof from2 === "function") {
    for (let key2 of __getOwnPropNames(from2))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from2[key2], enumerable: !(desc = __getOwnPropDesc(from2, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset2 = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset2);
        offset2 += buf.length;
      }
      if (offset2 < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset2);
      }
      return target;
    }
    function _mask(source, mask, output, offset2, length) {
      for (let i = 0; i < length; i++) {
        output[offset2 + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (data instanceof ArrayBuffer) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset2, length) {
        if (length < 24) _mask(source, mask, output, offset2, length);
        else websocketMask(source, mask, output, offset2, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset2, length) {
          if (length < 48) _mask(source, mask, output, offset2, length);
          else bufferUtil.mask(source, mask, output, offset2, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var kError = /* @__PURE__ */ Symbol("error");
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key2) => {
            let value = params[key2];
            if (value.length > 1) {
              throw new Error(`Parameter "${key2}" must have only a single value`);
            }
            value = value[0];
            if (key2 === "client_max_window_bits") {
              if (value !== true) {
                const num = +value;
                if (!Number.isInteger(num) || num < 8 || num > 15) {
                  throw new TypeError(
                    `Invalid value for parameter "${key2}": ${value}`
                  );
                }
                value = num;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
            } else if (key2 === "server_max_window_bits") {
              const num = +value;
              if (!Number.isInteger(num) || num < 8 || num > 15) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
              value = num;
            } else if (key2 === "client_no_context_takeover" || key2 === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key2}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key2}"`);
            }
            params[key2] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key2 = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key2] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key2];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key2 = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key2] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key2];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code2) {
      return code2 >= 1e3 && code2 <= 1014 && code2 !== 1004 && code2 !== 1005 && code2 !== 1006 || code2 >= 3e3 && code2 <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset2 = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset2);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset2);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        const buf = this.consume(2);
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code2 = data.readUInt16BE(0);
            if (!isValidStatusCode(code2)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code2}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code2, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message2, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message2}` : message2
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset2 = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset2 = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset2 += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset2 += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset2 : offset2);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset2 - 4] = mask[0];
        target[offset2 - 3] = mask[1];
        target[offset2 - 2] = mask[2];
        target[offset2 - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset2, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code2, data, mask, cb) {
        let buf;
        if (code2 === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code2 !== "number" || !isValidStatusCode(code2)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code2, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code2, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code2, message2) {
            const event = new CloseEvent("close", {
              code: code2,
              reason: message2.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name2, elem) {
      if (dest[name2] === void 0) dest[name2] = [elem];
      else dest[name2].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code2 = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code2 = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code2] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code2 === 32 || code2 === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code2 === 59 || code2 === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name2 = header.slice(start, end);
            if (code2 === 44) {
              push(offers, name2, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name2;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code2] === 1) {
            if (start === -1) start = i;
          } else if (code2 === 32 || code2 === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code2 === 59 || code2 === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code2 === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code2 === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code2] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code2] === 1) {
              if (start === -1) start = i;
            } else if (code2 === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code2 === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code2 === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code2] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code2 === 32 || code2 === 9)) {
            if (end === -1) end = i;
          } else if (code2 === 59 || code2 === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code2 === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code2 === 32 || code2 === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http2 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes: randomBytes2, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL } = require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code2, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code2, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key2 = randomBytes2(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key2,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key3, value] of Object.entries(headers)) {
              options.headers[key3.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        req = websocket._req = request(opts);
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key2 + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message2 = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message2);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message2 = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message2);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message2 = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message2);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message2 = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message2);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message2) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message2);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code2, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code2;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code2 === 1005) websocket.close();
      else websocket.close(code2, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message2(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code2 = header.charCodeAt(i);
        if (end === -1 && tokenChars[code2] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code2 === 32 || code2 === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code2 === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http2 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key2 = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = +req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message2 = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message2);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message2 = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message2);
          return;
        }
        if (key2 === void 0 || !keyRegex.test(key2)) {
          const message2 = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message2);
          return;
        }
        if (version !== 13 && version !== 8) {
          const message2 = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message2, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message2 = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message2);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message2 = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message2);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === 8 ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code2, message2, headers) => {
              if (!verified) {
                return abortHandshake(socket, code2 || 401, message2, headers);
              }
              this.completeUpgrade(
                extensions,
                key2,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key2, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key2, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key2 + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code2, message2, headers) {
      message2 = message2 || http2.STATUS_CODES[code2];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message2),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code2} ${http2.STATUS_CODES[code2]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message2
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code2, message2, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message2);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code2, message2, headers);
      }
    }
  }
});

// online/server.mjs
var import_node_http = __toESM(require("node:http"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_crypto = require("node:crypto");

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// src/data.js
var HEROES = {
  sun: {
    name: "\u70EC\u9633",
    role: "\u6218\u58EB",
    weapon: "\u8D64\u9704\u91CD\u5251",
    title: "\u711A\u5929\u5251\u4E3B",
    color: "#ff7234",
    motto: "\u4E00\u5251\u51FA\u9798\uFF0C\u4E07\u91CC\u957F\u660E\u3002",
    hp: 1360,
    atk: 95,
    speed: 6.4,
    range: 2.7,
    period: 0.83,
    skills: [
      ["\u9010\u65E5\u65A9", "dash", 5, "\u6CBF\u76EE\u6807\u65B9\u5411\u7A81\u8FDB\uFF0C\u6A2A\u65A9\u6CBF\u9014\u654C\u4EBA\u3002"],
      ["\u8D64\u7130\u56DE\u65CB", "spin", 8, "\u6325\u5251\u73AF\u65A9\u4E24\u6B21\uFF0C\u5E76\u83B7\u5F97\u6301\u7EED\u62A4\u76FE\u3002"],
      ["\u5929\u706B\u5F52\u589F", "sun", 22, "\u53EC\u5524\u5929\u706B\u91CD\u51FB\u524D\u65B9\uFF0C\u51FB\u6655\u654C\u4EBA\u3002\u654C\u4EBA\u5931\u53BB\u7684\u751F\u547D\u8D8A\u591A\uFF0C\u4F24\u5BB3\u8D8A\u9AD8\u3002"]
    ]
  },
  frost: {
    name: "\u971C\u7FCE",
    role: "\u5C04\u624B",
    weapon: "\u51DD\u971C\u957F\u5F13",
    title: "\u5BD2\u5DDD\u6E38\u4FA0",
    color: "#64eaff",
    motto: "\u98CE\u8FC7\u96EA\u539F\uFF0C\u81EA\u6709\u56DE\u54CD\u3002",
    hp: 950,
    atk: 93,
    speed: 6.2,
    range: 8.7,
    period: 0.72,
    skills: [
      ["\u51B0\u7FBD\u9F50\u5C04", "volley", 5, "\u5C04\u51FA\u6247\u5F62\u7A7F\u900F\u7BAD\uFF0C\u547D\u4E2D\u9644\u5E26\u51CF\u901F\u3002"],
      ["\u8E0F\u96EA\u65E0\u75D5", "wind", 8, "\u5411\u540E\u7FFB\u8DC3\u8131\u79BB\u6218\u6597\uFF0C\u77ED\u65F6\u95F4\u5185\u5927\u5E45\u63D0\u5347\u653B\u901F\u3002"],
      ["\u51DB\u51AC\u4E4B\u5883", "ice", 22, "\u53EC\u5524\u6301\u7EED\u56DB\u79D2\u7684\u51B0\u98CE\u66B4\uFF0C\u51BB\u7ED3\u654C\u4EBA\u5E76\u9020\u6210\u591A\u6B21\u4F24\u5BB3\u3002"]
    ]
  },
  storm: {
    name: "\u7384\u9706",
    role: "\u6CD5\u5E08",
    weapon: "\u5FA1\u96F7\u661F\u6756",
    title: "\u4E5D\u9704\u53F8\u547D",
    color: "#ba89ff",
    motto: "\u4EE5\u96F7\u4E3A\u4EE4\uFF0C\u5524\u9192\u7FA4\u661F\u3002",
    hp: 980,
    atk: 83,
    speed: 6.15,
    range: 7.9,
    period: 0.95,
    skills: [
      ["\u8FDE\u9501\u96F7\u9E23", "bolt", 4.5, "\u95EA\u7535\u5728\u81F3\u591A\u4E94\u540D\u654C\u4EBA\u95F4\u8DF3\u8DC3\u3002"],
      ["\u96F7\u5149\u7981\u57DF", "ring", 8, "\u6491\u5F00\u96F7\u76FE\uFF0C\u7729\u6655\u8EAB\u8FB9\u654C\u4EBA\u5E76\u9020\u6210\u4F24\u5BB3\u3002"],
      ["\u4E07\u94A7\u5929\u7F5A", "storm", 20, "\u8FDE\u7EED\u843D\u4E0B\u4E94\u9053\u5929\u96F7\uFF0C\u8F70\u51FB\u76EE\u6807\u533A\u57DF\uFF0C\u6700\u540E\u4E00\u51FB\u9644\u5E26\u7729\u6655\u3002"]
    ]
  },
  jade: {
    name: "\u82CD\u5CB3",
    role: "\u5766\u514B",
    weapon: "\u9F99\u7EB9\u9524\u76FE",
    title: "\u9752\u9F99\u5B88\u5C06",
    color: "#48efab",
    motto: "\u6211\u5728\u6B64\u5904\uFF0C\u5C71\u6CB3\u65E0\u6059\u3002",
    hp: 1790,
    atk: 86,
    speed: 5.8,
    range: 2.6,
    period: 0.99,
    skills: [
      ["\u88C2\u5730\u9524", "hammer", 5, "\u5411\u524D\u65B9\u7838\u51FA\u88C2\u9699\uFF0C\u51FB\u6655\u8DEF\u5F84\u4E0A\u7684\u654C\u4EBA\u3002"],
      ["\u4E0D\u52A8\u5982\u5C71", "shield", 10, "\u56DE\u590D\u751F\u547D\uFF0C\u4E3A\u9644\u8FD1\u53CB\u519B\u548C\u81EA\u5DF1\u5957\u4E0A\u62A4\u76FE\u3002"],
      ["\u9F99\u5760\u4E5D\u5DDD", "quake", 23, "\u8DC3\u5411\u76EE\u6807\u9707\u788E\u5927\u5730\uFF0C\u51FB\u6655\u654C\u4EBA\u5E76\u83B7\u5F97\u539A\u91CD\u62A4\u76FE\u3002"]
    ]
  },
  moon: {
    name: "\u7EEF\u6708",
    role: "\u523A\u5BA2",
    weapon: "\u6708\u8680\u53CC\u5203",
    title: "\u591C\u884C\u4E4B\u5F71",
    color: "#ff5aa8",
    motto: "\u89C1\u6708\u4E4B\u65F6\uFF0C\u5203\u5DF2\u4E34\u8EAB\u3002",
    hp: 1060,
    atk: 109,
    speed: 7.1,
    range: 2.35,
    period: 0.66,
    skills: [
      ["\u5F71\u88AD", "dagger", 4, "\u95EA\u81F3\u654C\u4EBA\u8EAB\u8FB9\uFF0C\u53CC\u5203\u4EA4\u9519\u65A9\u51FB\u3002"],
      ["\u6708\u5F71\u6B65", "moon", 8, "\u9041\u5165\u6708\u5F71\uFF0C\u77ED\u6682\u514D\u4F24\u5E76\u52A0\u901F\uFF0C\u7559\u4E0B\u4E00\u5708\u7206\u88C2\u6708\u5149\u3002"],
      ["\u5343\u5203\u7EFD\u653E", "blades", 20, "\u5316\u8EAB\u5200\u5149\uFF0C\u73AF\u7ED5\u76EE\u6807\u8FDE\u7EED\u65A9\u51FB\u4E94\u6B21\uFF0C\u671F\u95F4\u514D\u53D7\u4F24\u5BB3\u3002"]
    ]
  },
  ember: {
    name: "\u94DC\u96C0",
    role: "\u70AE\u624B",
    weapon: "\u91D1\u4E4C\u706B\u70AE",
    title: "\u5929\u5DE5\u5947\u624D",
    color: "#ffb32f",
    motto: "\u70B9\u71C3\u5F15\u7EBF\uFF0C\u7167\u4EAE\u591C\u7A7A\uFF01",
    hp: 1070,
    atk: 125,
    speed: 5.85,
    range: 8.25,
    period: 1.12,
    skills: [
      ["\u7206\u82AF\u5F39", "bomb", 5.5, "\u53D1\u5C04\u4E00\u679A\u91CD\u70AE\u5F39\uFF0C\u843D\u5730\u7206\u70B8\u5E76\u51CF\u901F\u654C\u4EBA\u3002"],
      ["\u8FC7\u8F7D\u63A8\u8FDB", "rocket", 8, "\u5411\u524D\u55B7\u5C04\u4F4D\u79FB\uFF0C\u811A\u4E0B\u7559\u4E0B\u6301\u7EED\u707C\u70E7\u7684\u706B\u7130\u3002"],
      ["\u7130\u706B\u76DB\u5178", "rain", 22, "\u547C\u53EB\u4E03\u8F6E\u706B\u529B\u8986\u76D6\uFF0C\u6301\u7EED\u8F70\u70B8\u76EE\u6807\u533A\u57DF\u3002"]
    ]
  }
};
var IDS = Object.keys(HEROES);
var SHOP = [
  ["\u9701\u98CE\u9774", "wind", 320, { speed: 1.15, haste: 0.08 }],
  ["\u65A9\u661F\u5200", "dagger", 450, { atk: 39 }],
  ["\u7384\u94C1\u7532", "shield", 420, { hp: 380, armor: 0.08 }],
  ["\u56DE\u6625\u7389", "ring", 500, { hp: 260, regen: 13 }],
  ["\u8D64\u91D1\u5F29", "volley", 660, { haste: 0.35, atk: 28 }],
  ["\u996E\u8840\u5203", "dash", 760, { atk: 40, drain: 0.19 }],
  ["\u9706\u5149\u5370", "bolt", 700, { amp: 0.32, cdr: 0.12 }],
  ["\u957F\u751F\u9F0E", "hammer", 820, { hp: 600, armor: 0.1 }],
  ["\u51CC\u4E91\u7FBD", "rocket", 950, { speed: 0.68, haste: 0.28, crit: 0.22 }],
  ["\u706D\u4E16\u5F13", "rain", 1150, { atk: 80, crit: 0.18 }],
  ["\u5929\u5FC3\u955C", "sun", 1250, { amp: 0.46, atk: 45, cdr: 0.13 }],
  ["\u6714\u6708\u9570", "moon", 1450, { atk: 100, drain: 0.15, crit: 0.12 }]
];
var buildFor = (id) => id === "jade" ? [2, 0, 3, 7, 6, 9] : ["storm", "ember"].includes(id) ? [1, 6, 0, 10, 5, 9] : id === "frost" ? [1, 4, 5, 8, 9, 11] : [1, 2, 5, 6, 9, 11];
var LANES = [
  [
    [-40, 40],
    [-40, -29],
    [-29, -40],
    [40, -40]
  ],
  [
    [-40, 40],
    [40, -40]
  ],
  [
    [-40, 40],
    [29, 40],
    [40, 29],
    [40, -40]
  ]
];
var TOWERS = [
  [
    [-40, 19],
    [-40, -12]
  ],
  [
    [-26, 26],
    [-12, 12]
  ],
  [
    [-12, 40],
    [19, 40]
  ]
];
var CAMP = [
  [-25, 2, "golem"],
  [-4, 25, "wolf"],
  [-31, -21, "wolf"],
  [-21, -31, "golem"],
  [25, -2, "golem"],
  [4, -25, "wolf"],
  [31, 21, "wolf"],
  [21, 31, "golem"],
  [-13, -13, "dragon"],
  [13, 13, "titan"]
];
var BASE = [
  [-40, 40],
  [40, -40]
];
var buffNames = ["\u82CD\u9F99\u4E4B\u6012", "\u5DE8\u7075\u4E4B\u4F51"];
var names = {
  soldier: "\u5251\u536B",
  caster: "\u7075\u5F29",
  siege: "\u653B\u57CE\u8F66",
  wolf: "\u7075\u72FC",
  golem: "\u5CA9\u7075",
  dragon: "\u82CD\u9F99",
  titan: "\u5DE8\u7075",
  tower: "\u9632\u5FA1\u5854",
  core: "\u661F\u6838"
};
var clamp = (v, a, b) => Math.min(b, Math.max(a, v));
var TASKS = {
  advance: "\u5E26\u7EBF",
  stage: "\u7B49\u5175",
  siege: "\u63A8\u5854",
  escort: "\u62A4\u9001",
  push: "\u52A9\u653B\u63A8\u5854",
  cover: "\u4FDD\u62A4\u961F\u53CB",
  rally: "\u96C6\u7ED3\u652F\u63F4",
  defend: "\u56DE\u9632",
  boss: "\u4E89\u593A\u9996\u9886",
  fight: "\u4EA4\u6218",
  focus: "\u96C6\u706B",
  kite: "\u62C9\u5F00\u8DDD\u79BB",
  heal: "\u8865\u7ED9",
  withdraw: "\u64A4\u51FA\u5854\u533A"
};
var TASK_KEYS = Object.keys(TASKS);

// src/obstacles.json
var obstacles_default = [[-34.1, 23.6, 1.54], [-31.8, 22.2, 1.95], [-29.7, 20.3, 1.44], [-33.3, 10.8, 2.18], [-31.5, 8.2, 1.96], [-32.2, 5.9, 1.39], [-22.8, 14.1, 1.67], [-22.4, 11.5, 1.89], [-19.7, 10, 1.62], [-11.4, 2.6, 1.69], [-14.1, 1.5, 1.89], [-14.4, -1.3, 1.65], [-20.9, -4.9, 1.76], [-23.8, -6.2, 2], [-24.9, -9, 1.76], [-33.9, -6.9, 1.54], [-32.8, -9.25, 2.05], [-33.4, -12.2, 2.02], [-34.3, -14.5, 1.17], [-24.4, -17.9, 1.43], [-26.8, -18.6, 1.45], [-34.2, -25.9, 1.25], [-18.95, -10.6, 1.33], [-6.35, -12.15, 1.23], [23.6, -34.1, 1.54], [22.2, -31.8, 1.95], [20.3, -29.7, 1.44], [10.8, -33.3, 2.18], [8.2, -31.5, 1.96], [5.9, -32.2, 1.39], [14.1, -22.8, 1.67], [11.5, -22.4, 1.89], [10, -19.7, 1.62], [2.6, -11.4, 1.69], [1.5, -14.1, 1.89], [-1.3, -14.4, 1.65], [-4.9, -20.9, 1.76], [-6.2, -23.8, 2], [-9, -24.9, 1.76], [-6.9, -33.9, 1.54], [-9.25, -32.8, 2.05], [-12.2, -33.4, 2.02], [-14.5, -34.3, 1.17], [-17.9, -24.4, 1.43], [-18.6, -26.8, 1.45], [-25.9, -34.2, 1.25], [-10.6, -18.95, 1.33], [-12.15, -6.35, 1.23], [34.1, -23.6, 1.54], [31.8, -22.2, 1.95], [29.7, -20.3, 1.44], [33.3, -10.8, 2.18], [31.5, -8.2, 1.96], [32.2, -5.9, 1.39], [22.8, -14.1, 1.67], [22.4, -11.5, 1.89], [19.7, -10, 1.62], [11.4, -2.6, 1.69], [14.1, -1.5, 1.89], [14.4, 1.3, 1.65], [20.9, 4.9, 1.76], [23.8, 6.2, 2], [24.9, 9, 1.76], [33.9, 6.9, 1.54], [32.8, 9.25, 2.05], [33.4, 12.2, 2.02], [34.3, 14.5, 1.17], [24.4, 17.9, 1.43], [26.8, 18.6, 1.45], [34.2, 25.9, 1.25], [18.95, 10.6, 1.33], [6.35, 12.15, 1.23], [-23.6, 34.1, 1.54], [-22.2, 31.8, 1.95], [-20.3, 29.7, 1.44], [-10.8, 33.3, 2.18], [-8.2, 31.5, 1.96], [-5.9, 32.2, 1.39], [-14.1, 22.8, 1.67], [-11.5, 22.4, 1.89], [-10, 19.7, 1.62], [-2.6, 11.4, 1.69], [-1.5, 14.1, 1.89], [1.3, 14.4, 1.65], [4.9, 20.9, 1.76], [6.2, 23.8, 2], [9, 24.9, 1.76], [6.9, 33.9, 1.54], [9.25, 32.8, 2.05], [12.2, 33.4, 2.02], [14.5, 34.3, 1.17], [17.9, 24.4, 1.43], [18.6, 26.8, 1.45], [25.9, 34.2, 1.25], [10.6, 18.95, 1.33], [12.15, 6.35, 1.23]];

// src/nav.js
var d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var point = (x, z) => ({ x, z });
var vec = (a, b) => {
  let s = d(a, b) || 1;
  return point((b.x - a.x) / s, (b.z - a.z) / s);
};
var along = (a, v, n) => point(a.x + n * v.x, a.z + n * v.z);
var face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
var dir = (a) => point(Math.sin(a), Math.cos(a));
var w = 95;
var key = (x, z) => Math.round(x) + 47 + (Math.round(z) + 47) * w;
var cells = Array.from({ length: w * w }, () => []);
var wall = new Uint8Array(w * w);
for (let o of obstacles_default) {
  let [x, z, r] = o;
  for (let i = Math.max(-47, Math.floor(x - r - 2)); i <= Math.min(47, x + r + 2); i++)
    for (let j = Math.max(-47, Math.floor(z - r - 2)); j <= Math.min(47, z + r + 2); j++) {
      let k = key(i, j);
      cells[k].push(o);
      if (Math.hypot(x - i, z - j) < r + 0.66) wall[k] = 1;
    }
}
var from = (k) => point(k % w - 47, Math.floor(k / w) - 47);
function move(a, x, z) {
  a.x = clamp(x, -46.9, 46.9);
  a.z = clamp(z, -46.9, 46.9);
  if (a.bridge) {
    let err = a.x + a.z - clamp(a.x + a.z, -11.68, 11.68);
    a.x -= err * 0.5;
    a.z -= err * 0.5;
    let diag = a.x - a.z - clamp(a.x - a.z, -91.5, 91.5);
    a.x -= diag * 0.5;
    a.z += diag * 0.5;
    return;
  }
  for (let [u, v, r] of cells[key(a.x, a.z)] || []) {
    let dx = a.x - u, dz = a.z - v, l = Math.sqrt(dx * dx + dz * dz);
    if (l === 0) {
      a.x = u + r + 0.36;
      a.z = v;
    } else if (l < r + 0.36) {
      a.x = u + dx * (r + 0.36) / l;
      a.z = v + dz * (r + 0.36) / l;
    }
  }
  a.x = clamp(a.x, -46.9, 46.9);
  a.z = clamp(a.z, -46.9, 46.9);
}
function clear(a, b) {
  if (a.bridge || b.bridge) return true;
  const dx = b.x - a.x, dz = b.z - a.z, len2 = dx * dx + dz * dz;
  if (len2 < 1e-8) return true;
  const n = Math.ceil(Math.sqrt(len2) / 1.3);
  for (let i = 0; i <= n; i++) {
    for (const [x, z, r] of cells[key(a.x + dx * i / n, a.z + dz * i / n)] || []) {
      const sx = x - a.x, sz = z - a.z;
      const t = clamp((sx * dx + sz * dz) / len2, 0, 1);
      if (t > 0 && (sx - t * dx) ** 2 + (sz - t * dz) ** 2 < (r + 0.36 - 1e-6) ** 2) return false;
    }
  }
  return true;
}
var nodes = w * w;
var prev = new Int32Array(nodes);
var costs = new Float64Array(nodes);
var scores = new Float64Array(nodes);
var heap = new Int32Array(nodes);
var places = new Int32Array(nodes);
var neighbors = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
var size = 0;
function put(v) {
  let i = places[v] < 0 ? size++ : places[v];
  while (i > 0) {
    const j = i - 1 >> 1;
    if (scores[heap[j]] <= scores[v]) break;
    heap[i] = heap[j];
    places[heap[i]] = i;
    i = j;
  }
  heap[i] = v;
  places[v] = i;
}
function take() {
  const first = heap[0], last = heap[--size];
  if (size) {
    let i = 0;
    while (2 * i + 1 < size) {
      let j = 2 * i + 1;
      if (j + 1 < size && scores[heap[j + 1]] < scores[heap[j]]) j++;
      if (scores[heap[j]] >= scores[last]) break;
      heap[i] = heap[j];
      places[heap[i]] = i;
      i = j;
    }
    heap[i] = last;
    places[last] = i;
  }
  places[first] = -2;
  return first;
}
function path(a, b) {
  const dest = { x: b.x, z: b.z, bridge: a.bridge };
  move(dest, b.x, b.z);
  if (clear(a, dest)) return [dest];
  const start = key(a.x, a.z);
  let goal = key(dest.x, dest.z);
  if (wall[goal]) {
    let best2 = Infinity;
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const k = key(dest.x + x, dest.z + z);
        if (k < 0 || k >= nodes || wall[k]) continue;
        const q2 = from(k), length = d(q2, dest);
        if (length < best2 && clear(q2, dest)) {
          goal = k;
          best2 = length;
        }
      }
  }
  const gx = goal % w, gz = Math.floor(goal / w);
  const estimate = (k) => {
    const x = Math.abs(k % w - gx), z = Math.abs(Math.floor(k / w) - gz);
    return Math.max(x, z) + 0.41421356 * Math.min(x, z);
  };
  costs.fill(Infinity);
  places.fill(-1);
  size = 0;
  let closest = start, best = Infinity;
  costs[start] = 0;
  scores[start] = estimate(start);
  put(start);
  while (size) {
    const k = take(), h = estimate(k);
    if (h < best) {
      best = h;
      closest = k;
    }
    if (k === goal) break;
    for (const off of neighbors) {
      const j = k + off;
      if (j < 0 || j >= nodes || wall[j] || places[j] === -2) continue;
      const x = j % w - k % w;
      if (Math.abs(x) > 1) continue;
      const corner = x !== 0 && Math.abs(off) > 1;
      if (corner && (wall[k + x] || wall[j - x])) continue;
      const cost = costs[k] + (corner ? Math.SQRT2 : 1);
      if (cost >= costs[j]) continue;
      if (k === start && !clear(a, from(j))) continue;
      costs[j] = cost;
      prev[j] = k;
      scores[j] = cost + estimate(j);
      put(j);
    }
  }
  const steps = [], result = [];
  for (let i = closest; i !== start; i = prev[i]) steps.push(from(i));
  while (steps.length) {
    if (clear(a, dest)) break;
    let i = 0;
    while (i < steps.length - 1 && !clear(a, steps[i])) i++;
    a = steps[i];
    result.push(a);
    steps.length = i;
  }
  if (clear(a, dest)) result.push(dest);
  return result;
}

// src/tactics.js
var live = (u) => u && u.hp > 0;
var healthy = (u) => u.hp / u.max;
var ranged = (u) => u.range > 4;
var sign = (u) => u.team ? -1 : 1;
var distance2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
var flank = (u) => Math.sign(u.side) || (u.id % 2 ? 1 : -1);
function offset(a, b, lateral, forward = 0) {
  const v = vec(a, b);
  return { x: a.x - v.z * lateral + v.x * forward, z: a.z + v.x * lateral + v.z * forward };
}
function drive(m, u, mode, destination, focus = null) {
  if (u.intent !== mode || u.focus !== focus) {
    u.steerSample = null;
    u.repath = 0;
    u.bypass = null;
    u.intentSince = m.t;
  }
  u.intent = mode;
  u.task = mode;
  if (u.hero && mode === "fight") {
    if (u.job?.until > m.t && ["defend", "cover", "boss"].includes(u.job.type)) u.task = u.job.type;
    else if (focus?.hero && m.heroes.some((h) => h !== u && live(h) && h.team === u.team && h.focus === focus && d(h, focus) < 12))
      u.task = "focus";
  }
  u.destination = destination;
  u.focus = focus;
}
var Tactics = class {
  constructor(m, tracks, attackable) {
    this.m = m;
    this.tracks = tracks;
    this.attackable = attackable;
    this.next = 0;
  }
  update() {
    const m = this.m;
    if (m.t < this.next) return;
    this.next = m.t + 0.42;
    for (const team of [0, 1]) {
      const friends = m.heroes.filter((h) => h.team === team && live(h));
      const foes = m.heroes.filter((h) => h.team !== team && live(h));
      const bots = friends.filter((u) => (u.bot || m.autoplay) && !u.retreat && healthy(u) > 0.22);
      const busy = /* @__PURE__ */ new Set();
      for (const h of bots) {
        let mark = null, high = -Infinity;
        for (const foe of foes) {
          if (foe.invul > 0 || distance2(h, foe) > 12 ** 2) continue;
          const near = friends.filter((v) => v !== h && d(v, foe) < 10.5);
          if (!near.length) continue;
          const score = (1 - healthy(foe)) * 5 + (foe.stun > 0 ? 2 : 0) + (ranged(foe) ? 1 : 0) + (near.some((v) => v.focus === foe) ? 2 : 0) + (h.mark === foe ? 1 : 0) - 0.14 * d(h, foe);
          if (score > high) {
            high = score;
            mark = foe;
          }
        }
        h.mark = mark;
      }
      const send = (type, point3, n, range, subject = point3, lane = null) => {
        const score = (h) => d(point3, h) + (h.job?.subject === subject ? -5 : 0) + (type === "cover" && h.kind === "jade" ? -6 : 0) + (lane != null && lane === h.lane ? -4 : 0);
        const candidates = bots.filter((h) => h !== subject && !busy.has(h) && d(h, point3) <= range).sort((a, b) => score(a) - score(b) || a.id - b.id);
        for (const h of candidates.slice(0, n)) {
          h.job = { type, point: point3, subject, lane, until: m.t + (type === "cover" ? 1.45 : 1.1) };
          busy.add(h);
        }
      };
      const core = m.cores[team];
      const enemies = m.units.filter((v) => v.team === 1 - team && live(v));
      const attackers = enemies.filter((v) => d(v, core) < 14);
      if (attackers.length) {
        const count = attackers.filter((v) => v.hero).length;
        send("defend", core, Math.min(3, 1 + count), Infinity);
      }
      const call = team ? m.redCall : m.call;
      if (call?.until > m.t) {
        for (const h of call.responders)
          if (bots.includes(h) && !busy.has(h)) {
            h.job = { type: "rally", point: call, subject: call, until: call.until };
            busy.add(h);
          }
      }
      for (const h of friends.slice().sort((a, b) => healthy(a) - healthy(b))) {
        if (!ranged(h) && healthy(h) > 0.46) continue;
        const diver = foes.find((v) => d(h, v) < 4.8 && (v.focus === h || !ranged(v) || healthy(h) < 0.45));
        if (diver) send("cover", diver, 1, 14, h);
      }
      if (!m.bridge) {
        for (const tower of m.buildings) {
          if (tower.team !== team || tower.kind !== "tower" || !live(tower) || tower.locked) continue;
          const under = enemies.filter((v) => d(v, tower) < tower.range + 1);
          if (!under.some((v) => v.creep) || !under.some((v) => v.hero) && under.length < 3) continue;
          if (friends.some((h) => !h.retreat && d(h, tower) < 10)) continue;
          send("defend", tower, 1, 34, tower, tower.lane);
        }
        for (const camp of m.camps) {
          if (!camp.boss || !live(camp) || camp.aggro <= 0 || !camp.focus) continue;
          const contest = camp.focus.team !== team;
          if (contest && (m.difficulty === 0 || healthy(camp) > 0.82)) continue;
          send("boss", camp, contest ? 2 : 1, 18);
        }
        const end = m.cores[1 - team];
        if (!end.locked && !attackers.length) {
          const wave = m.units.filter(
            (v) => v.creep && v.team === team && live(v) && d(v, end) < 35 && !m.buildings.some((b) => b.team !== team && b.lane === v.lane && live(b))
          ).sort((a, b) => distance2(a, end) - distance2(b, end))[0];
          if (wave) {
            const choices = bots.filter((h) => !busy.has(h) && healthy(h) > 0.37 && d(h, wave) < 44).sort(
              (a, b) => d(a, wave) - d(b, wave) + (a.job?.type === "escort" ? -5 : 0) - (b.job?.type === "escort" ? -5 : 0)
            );
            for (const h of choices.slice(0, 3)) {
              h.job = { type: "escort", point: end, subject: end, lane: wave.lane, until: m.t + 2.2 };
              busy.add(h);
            }
          }
        }
        if (!attackers.length) {
          const lane = m.buildings.filter(
            (b) => live(b) && b.team !== team && b.kind === "tower" && !b.locked && m.units.some((c) => c.creep && c.team === team && live(c) && d(c, b) < b.range + 1)
          ).sort((a, b) => healthy(a) - healthy(b))[0];
          if (lane && friends.filter((h) => d(h, lane) < 12).length < 2) {
            const off = bots.filter((h) => !busy.has(h) && !live(h.focus) && healthy(h) > 0.53 && d(h, lane) < 24).sort((a, b) => d(a, lane) - d(b, lane))[0];
            if (off) {
              off.job = { type: "push", point: lane, subject: lane, lane: lane.lane, until: m.t + 2 };
              busy.add(off);
            }
          }
        }
      }
      for (const h of friends) if (!busy.has(h) && h.job?.until <= m.t) h.job = null;
    }
  }
  // Determine coverage from live minions, including those from other lanes at the core.
  screened(u, b) {
    return this.m.units.some(
      (c) => c.creep && live(c) && c.team === u.team && distance2(c, b) < (b.range - 0.15) ** 2
    );
  }
  finish(u, b) {
    return b.kind === "core" && !b.locked && b.hp <= u.atk * 0.17 && u.hp > b.atk && d(u, b) <= u.range + b.r;
  }
  mission(u) {
    const m = this.m, j = u.job;
    if (j?.until > m.t && j.point.hp !== 0 && j.subject.hp !== 0) return j;
    return null;
  }
  laneGoal(u, step) {
    const tr = this.tracks[u.lane];
    return tr.at(tr.near(u) + step * sign(u), u.side);
  }
  station(u, j) {
    const p = j.point;
    if (j.type === "escort") {
      const tr = this.tracks[j.lane], t = tr.near(u);
      return tr.at(t + sign(u) * 7.2, u.side);
    }
    if (j.type === "defend") {
      const tr = this.tracks[j.lane ?? u.lane];
      return tr.at(tr.near(p) + sign(u) * (ranged(u) ? 3.3 : 6.2), u.side);
    }
    if (j.type === "rally")
      return offset(p, this.m.cores[1 - u.team], flank(u) * 1.65, ranged(u) ? -2.1 : 1.3);
    return p;
  }
  // Pin staging positions to the building, never to the moving bot itself.
  // The extra clearance prevents re-entry across the aggro threshold.
  gate(u, goal) {
    const m = this.m;
    let gate = null;
    for (const b2 of m.buildings) {
      if (b2.team === u.team || !live(b2)) continue;
      const dist2 = d(b2, u);
      if (dist2 > b2.range + 5.5) continue;
      if (b2.kind === "core" && !b2.locked && this.finish(u, b2)) continue;
      const underFire2 = b2.focus === u && b2.aggro > 0;
      if (!underFire2 && this.screened(u, b2)) continue;
      if (!underFire2 && dist2 > b2.range + 1.25 && d(goal, b2) >= dist2 && goal !== b2) continue;
      if (!gate || dist2 < gate.dist) gate = { b: b2, dist: dist2, underFire: underFire2 };
    }
    if (!gate) return null;
    const { b, dist, underFire } = gate;
    const r = b.range + (ranged(u) ? 3.25 : 2);
    const tr = this.tracks[b.lane ?? u.lane], t = tr.near(b);
    let p = tr.at(t - sign(u) * r, clamp(u.side, -3.2, 3.2));
    if (dist < 1 || d(p, u) > 11 || d(p, b) < b.range + 1) p = along(b, vec(b, u), r);
    return { b, p, dist, underFire };
  }
  target(u, job, gate) {
    const m = this.m;
    let best = null, high = -Infinity;
    const march = job && d(u, job.point) > 12;
    const current = u.focus;
    const friends = m.heroes.filter(
      (h) => h !== u && live(h) && h.team === u.team && distance2(h, u) < 15 * 15
    );
    for (const v of m.units) {
      if (!this.attackable(u, v) || distance2(u, v) > 16 ** 2) continue;
      const len = d(u, v), reach = u.range + v.r;
      if (v.neutral) {
        const called = job?.type === "rally" && v.aggro > 0 && v.focus?.team === u.team && d(v, job.point) < 10;
        if (!called && !(job?.type === "boss" && job.point === v)) continue;
      }
      if (len > Math.max(reach + 1, v.hero ? 12.4 : 11.6) + v.r) continue;
      if (march && job.type !== "escort" && (len > reach || !v.hero && d(v, job.point) > d(u, job.point)))
        continue;
      if (gate && (v.structure || len > reach + 0.25 && d(v, gate.b) < gate.b.range + 1.5)) continue;
      if (v.structure && !this.screened(u, v) && !this.finish(u, v)) continue;
      let score = 10 - len + (len < reach ? 2.2 : 0);
      if (v.hero) {
        score += 6.4 + (1 - healthy(v)) * 6;
        if (v.stun > 0) score += 1.6;
        if (job?.type === "cover" && job.point === v) score += 6;
        if (ranged(v) && u.kind === "moon") score += 3.5;
        if (friends.some((h) => h.focus === v)) score += 3.4;
        if (u.mark === v) score += 3.25;
        if (v.hp + v.shield <= u.atk * 1.8) score += 3;
        if (!ranged(u) && len > 7 && friends.length === 0 && healthy(u) < 0.55) score -= 7;
        if (m.buildings.some(
          (b) => b.team === v.team && live(b) && distance2(v, b) < b.range * b.range && len > reach
        )) {
          if (healthy(v) > 0.23) continue;
          score -= 5;
        }
      } else if (v.structure) {
        score += (v.kind === "core" ? 17 : 9) + (1 - healthy(v)) * 6;
      } else if (v.neutral) score += 11;
      else {
        if (v.hp <= u.atk) score += 2.4;
        if (v.kind === "siege") score += 1.5;
        if (job?.type === "defend" && d(v, job.point) < 10) score += 5;
      }
      if (v === current) score += m.t - u.intentSince < 0.85 ? 4 : 1.65;
      if (job?.type === "defend" && d(v, job.point) > 15) score -= 10;
      if (score > high) {
        high = score;
        best = v;
      }
    }
    return best;
  }
  // Pick an open firing lane or melee approach, rather than aiming all units
  // directly at the target's centre. Fixed preferences break symmetric ties.
  engage(u, b) {
    const r = u.range + b.r, gap = d(u, b);
    const near = b.hero && !ranged(b);
    const range = ranged(u);
    const angle = face(b, u);
    const limit = range ? r - 1.15 : Math.max(r - 0.46, u.r + b.r + 0.34);
    const aim = range ? limit : Math.min(limit, gap);
    const side = flank(u);
    const friends = this.m.heroes.filter(
      (v) => v.team === u.team && v !== u && live(v) && distance2(v, b) < (r + 4) ** 2
    );
    const crowded = friends.some((v) => distance2(v, u) < 2.05 ** 2);
    const kite = range && near && gap < (u.intent === "kite" ? r * 0.76 : r * 0.59);
    if (gap < r - 0.1 && !crowded && !kite) return null;
    let best = null, weight = Infinity;
    for (const turn of [0, 0.34 * side, -0.34 * side, 0.69 * side, -0.69 * side]) {
      const p = along(b, dir(angle + turn), aim);
      const safe = { bridge: u.bridge };
      move(safe, p.x, p.z);
      if (d(safe, p) > 0.54 || d(safe, b) > r - 0.04) continue;
      let cost = d(u, safe) + Math.abs(turn) * 1.4;
      for (const v of friends) {
        const f = v.destination && v.focus === b ? v.destination : v;
        cost += Math.max(0, (range ? 3 : 2.1) - d(f, safe)) * 2.3;
        if (distance2(v, safe) < 1.5 ** 2) cost += 1.6;
      }
      if (kite) cost += d(this.m.cores[u.team], safe) * 0.22;
      if (u.kind === "moon" && b.hero && turn * side > 0) cost -= 1.1;
      if (this.m.buildings.some((t) => t !== b && live(t) && distance2(t, safe) < (u.r + t.r + 0.25) ** 2))
        cost += 9;
      if (cost < weight) {
        weight = cost;
        best = safe;
      }
    }
    return best || (gap > r ? b : null);
  }
  cast(u, b, gate) {
    const m = this.m;
    if (u.anim > 0.14) return;
    const tryCast = (i) => u.cd[i] <= 0 && m.cast(i, u, b);
    if (u.kind === "jade" && u.cd[1] <= 0) {
      const wounded = m.heroes.some((h) => h.team === u.team && live(h) && healthy(h) < 0.6 && d(h, u) < 5.25);
      if (wounded && m.cast(1, u, b)) return;
    }
    if (!live(b) || b.structure) return;
    const gap = d(u, b), close = gap < 4.35;
    const threatened = b.hero && close;
    if (threatened && (u.kind === "frost" || u.kind === "ember")) {
      const back = along(u, vec(b, u), 4.8);
      if (clear(u, back) && !m.buildings.some((t) => live(t) && t.team !== u.team && d(back, t) < t.range + 0.7) && tryCast(1))
        return;
    }
    if (u.kind === "storm" && threatened && b.stun < 0.24 && tryCast(1)) return;
    if (u.kind === "moon" && threatened && healthy(u) < 0.58 && tryCast(1)) return;
    const canDive = !gate && !m.buildings.some((t) => live(t) && t.team !== u.team && d(t, b) < t.range + 1.1);
    const abilityRange = ranged(u) ? 9 : u.kind === "moon" ? 6.5 : 5.5;
    const heavy = b.boss || b.hero && (b.hp + b.shield > u.atk * 1.15 || m.heroes.some((h) => h !== b && h.team === b.team && live(h) && d(h, b) < 4));
    const control = ["jade", "sun", "frost"].includes(u.kind);
    if (heavy && u.lv >= 3 && gap < abilityRange && (!control || b.stun < 0.33 && !(b.controlUntil > m.t)) && (!["jade", "moon"].includes(u.kind) || canDive) && tryCast(2)) {
      if (control) b.controlUntil = m.t + 0.56;
      return;
    }
    if (u.kind === "sun" && close && tryCast(1)) return;
    if (u.kind === "jade" && (b.stun > 0.25 || b.controlUntil > m.t)) return;
    if (!ranged(u) && !canDive && u.kind !== "jade") return;
    if (gap < abilityRange && (b.hero || b.boss || ranged(u) || gap > 3 || u.kind === "jade")) tryCast(0);
  }
  hero(u) {
    const m = this.m;
    let hp = healthy(u);
    if (hp < 0.46 && u.heal <= 0 && d(u, m.cores[u.team]) > 8) m.potion(u);
    hp = healthy(u);
    if (hp < 0.22) u.retreat = true;
    if (hp > 0.74) u.retreat = false;
    if (u.retreat) {
      const heal = m.shrines.filter(
        (p) => p.cd <= 0 && d(p, u) < 10 && !m.heroes.some((h) => h.team !== u.team && live(h) && d(h, p) < 4)
      ).sort((a, b2) => d(a, u) - d(b2, u))[0];
      drive(m, u, "heal", heal || u.start);
      return;
    }
    const job = this.mission(u);
    const goal = job ? this.station(u, job) : this.laneGoal(u, 6.8);
    let gate = this.gate(u, goal);
    if (gate && (gate.underFire || gate.dist < gate.b.range + 1.1)) {
      drive(m, u, "withdraw", gate.p);
      return;
    }
    let b = this.target(u, job, gate);
    if (!b) {
      drive(m, u, gate ? "stage" : job?.type || "advance", gate?.p || goal);
    } else {
      if (!gate && !b.structure) gate = this.gate(u, b);
      const reach = u.range + b.r;
      let p = this.engage(u, b);
      if (gate && p && d(p, gate.b) < gate.b.range + 1) {
        if (d(u, b) > reach) {
          drive(m, u, "stage", gate.p);
          return;
        }
        p = null;
      }
      const mode = b.structure ? "siege" : ranged(u) && b.hero && p && d(p, b) > d(u, b) + 0.6 ? "kite" : "fight";
      drive(m, u, mode, p, b);
    }
    this.cast(u, b, gate);
  }
  creep(u) {
    const m = this.m, tr = this.tracks[u.lane], t = tr.near(u);
    const front = tr.at(t + sign(u) * 4.7, u.side);
    const v = vec(u, front);
    let best = null, top = -Infinity;
    for (const b of m.units) {
      if (!this.attackable(u, b) || b.neutral || distance2(u, b) > (8 + b.r) ** 2) continue;
      const gap = d(u, b), reach = u.range + b.r, ready = gap < reach;
      const ahead = (b.x - u.x) * v.x + (b.z - u.z) * v.z;
      if (!ready && !b.structure && (ahead < -1.5 || d(b, tr.at(tr.near(b))) > 6.8)) continue;
      if (b.hero && !ready && (gap > 5.2 || ahead < 0)) continue;
      const siege = u.kind === "siege";
      let score = -gap + (ready ? 3 : 0) + (u.focus === b ? 2.1 : 0);
      if (b.structure) score += b.kind === "core" ? 24 : siege ? 18 : ready ? 7.5 : 2;
      else if (b.creep) score += 7 + (b.hp <= u.atk ? 1.4 : 0);
      else if (b.hero && b.focus?.hero && b.focus.team === u.team) score += 3;
      if (score > top) {
        best = b;
        top = score;
      }
    }
    if (!best) {
      drive(m, u, "march", front);
    } else {
      const radius = u.range + best.r - 0.32;
      const delta = clamp(u.side * 0.58, -radius * 0.56, radius * 0.56);
      const spot = offset(best, u, delta, Math.sqrt(radius ** 2 - delta ** 2));
      drive(m, u, best.structure ? "siege" : "fight", spot, best);
    }
  }
};
function detour(m, u, p) {
  if (!p || d(u, p) < 1.25) {
    u.steerSample = null;
    u.bypass = null;
    return p;
  }
  if (u.bypass?.until > m.t && d(u, u.bypass) > 0.35) return u.bypass;
  const prev2 = u.steerSample;
  if (!prev2 || m.t - prev2.last > 0.16) {
    u.steerSample = { x: u.x, z: u.z, last: m.t, since: m.t };
    return p;
  }
  prev2.last = m.t;
  if (m.t - prev2.since < 0.8) return p;
  if (d(prev2, u) < 0.58) {
    u.repath = 0;
    u.route = [];
    let best = -Infinity;
    const base = face(u, p);
    for (const angle of [1.03, -1.03, 1.54, -1.54, 2.1, -2.1]) {
      const q2 = along(u, dir(base + angle), 2.15);
      if (!clear(u, q2)) continue;
      const probe = { bridge: u.bridge };
      move(probe, q2.x, q2.z);
      if (d(q2, probe) > 0.1) continue;
      let score = -d(p, q2);
      for (const b of m.units) {
        if (b === u || !live(b) || distance2(q2, b) > 20) continue;
        score -= Math.max(0, b.r + u.r + 0.55 - d(q2, b)) * (b.structure ? 9 : 1.8);
      }
      if (score > best) {
        best = score;
        u.bypass = { ...q2, until: m.t + 0.45 };
      }
    }
  }
  u.steerSample = null;
  return u.bypass?.until > m.t ? u.bypass : p;
}

// src/sim.js
var track = LANES.map((nodes2) => {
  let segs = [], length = 0;
  for (let i = 1; i < nodes2.length; i++) {
    let a = point(...nodes2[i - 1]), b = point(...nodes2[i]), v = vec(a, b), len = d(a, b);
    segs.push({ a, b, len, v, t: length });
    length += len;
  }
  return {
    length,
    at(t, side = 0) {
      t = clamp(t, 0, length);
      let s = segs.find((s2) => s2.t + s2.len >= t) || segs.at(-1);
      let p = along(s.a, s.v, t - s.t);
      return point(p.x - s.v.z * side, p.z + s.v.x * side);
    },
    near(p) {
      let best = Infinity, res = 0;
      for (let { a, v, len, t } of segs) {
        let dot = clamp((p.x - a.x) * v.x + (p.z - a.z) * v.z, 0, len), dist = d(p, along(a, v, dot));
        if (dist < best) {
          best = dist;
          res = t + dot;
        }
      }
      return res;
    }
  };
});
var stat = {
  tower: [3050, 158, 9.9, 1, 1.55, 4.9],
  core: [5200, 181, 10.8, 0.92, 2.35, 5.3],
  soldier: [410, 37, 1.65, 1.08, 0.48, 1.52],
  caster: [286, 45, 6, 1.36, 0.42, 1.65],
  siege: [720, 73, 6.8, 1.4, 0.62, 1.95],
  golem: [1170, 66, 2.4, 1.35, 0.86, 2.6],
  wolf: [840, 60, 2.2, 1, 0.69, 2],
  dragon: [4560, 135, 6, 1.1, 1.5, 4.2],
  titan: [4930, 142, 4, 1.22, 1.65, 4.4]
};
var alive = (u) => u && u.hp > 0;
var friend = (a, b) => a.team === b.team;
var inRange = (a, b, n = a.range) => d(a, b) < n + b.r;
var targetable = (a, b) => alive(b) && !friend(a, b) && !(b.locked || b.invul > 0);
function unit(id, team, kind, x, z) {
  const hero = !!HEROES[kind], structure = ["tower", "core"].includes(kind), neutral = team === 2, creep = !hero && !structure && !neutral;
  const h = HEROES[kind];
  let [max, atk, range, period, r, top] = hero ? [h.hp, h.atk, h.range, h.period, 0.62, 2.83] : stat[kind];
  return {
    id,
    kind,
    name: hero ? h.name : names[kind],
    team,
    x,
    z,
    start: point(x, z),
    angle: team === 1 ? -0.785 : 2.356,
    hero,
    structure,
    neutral,
    creep,
    max,
    hp: max,
    atk,
    range,
    period,
    r,
    top,
    speed: h?.speed ?? (neutral ? 3.8 : 4.35),
    invul: 0,
    stun: 0,
    slow: 0,
    shield: 0,
    shieldTime: 0,
    boost: 0,
    rage: 0,
    cd: [0, 0, 0],
    attack: 0,
    pose: "Idle",
    anim: 0,
    seq: 0,
    think: 0,
    lv: 1,
    xp: 0,
    required: 180,
    gold: 340,
    kills: 0,
    deaths: 0,
    assists: 0,
    bag: [],
    armor: 0,
    amp: 0,
    haste: 0,
    drain: 0,
    crit: 0,
    regen: 0,
    cdr: 0,
    recall: 0,
    heal: 0,
    dead: 0,
    respawn: 0,
    hit: 0,
    focus: null,
    aggro: 0,
    helpers: /* @__PURE__ */ new Map(),
    vx: 0,
    vz: 0,
    run: false,
    route: [],
    repath: 0
  };
}
var timers = [
  "attack",
  "anim",
  "think",
  "invul",
  "stun",
  "slow",
  "boost",
  "rage",
  "heal",
  "aggro",
  "hit",
  "repath"
];
var blue = "#45ddff";
var red = "#ff4a64";
function yieldsTo(u, h) {
  return h.hero && (u.creep || u.bot && !h.bot && friend(u, h));
}
function steerAroundHeroes(u, heading, heroes, buildings) {
  let lo = 0, hi = 0, arcs;
  function consider(b, margin) {
    const dx = b.x - u.x, dz = b.z - u.z;
    const r = u.r + b.r + margin, distance22 = dx * dx + dz * dz;
    if (distance22 > (r + 1.85) ** 2 || distance22 < 1e-10) return;
    const ahead = dx * heading.x + dz * heading.z;
    const cross = dx * heading.z - dz * heading.x;
    const center = Math.atan2(cross, ahead);
    const width = Math.asin(Math.min(1, r / Math.sqrt(distance22)));
    const left = center - width, right = center + width;
    arcs ??= [];
    arcs.push([left, right]);
    if (left < 0 && right > 0) {
      lo = Math.min(lo, left);
      hi = Math.max(hi, right);
    }
  }
  for (const h of heroes) if (alive(h) && yieldsTo(u, h) && h !== u.focus) consider(h, u.creep ? 0.29 : 0.35);
  if (!u.creep && !arcs) return null;
  for (const b of buildings) if (alive(b) && b !== u.focus) consider(b, 0.25);
  if (!hi) {
    u.passSide = 0;
    return heading;
  }
  let changed;
  do {
    changed = false;
    for (const [left, right] of arcs) {
      if (right <= lo || left >= hi) continue;
      if (left < lo) {
        lo = left;
        changed = true;
      }
      if (right > hi) {
        hi = right;
        changed = true;
      }
    }
  } while (changed);
  const angle = Math.atan2(heading.x, heading.z);
  const preferred = u.passSide || Math.sign(u.side) * (u.team ? 1 : -1) || (u.id % 2 ? 1 : -1);
  function cost(turn2) {
    const p = along(u, dir(angle + turn2), 1.55);
    const probe = { bridge: u.bridge };
    move(probe, p.x, p.z);
    const wall2 = d(probe, p);
    return Math.abs(turn2) + 8 * wall2 + (Math.sign(turn2) === preferred ? 0 : u.passSide ? 2.75 : 0.03);
  }
  const turn = cost(lo) <= cost(hi) ? lo : hi;
  u.passSide = Math.sign(turn);
  return dir(angle + turn);
}
function yieldToHeroes(u, heroes) {
  for (const h of heroes) {
    if (!alive(h) || !yieldsTo(u, h)) continue;
    const dx = u.x - h.x, dz = u.z - h.z, r = u.r + h.r + (u.creep && friend(u, h) ? 0.19 : 0);
    const dist2 = dx * dx + dz * dz;
    if (dist2 >= r * r) continue;
    const dist = Math.sqrt(dist2);
    const v = dist ? point(dx / dist, dz / dist) : dir(u.angle + Math.PI / 2);
    move(u, h.x + v.x * r, h.z + v.z * r);
  }
}
var Match = class {
  constructor(id = "sun", difficulty = 1, emit = () => {
  }, seed = 13070, bridge = false, seats = null) {
    this.bridge = bridge;
    this.networked = !!seats;
    this.redCall = null;
    this.redSignalAt = 0;
    this.shrines = bridge ? [
      [-10, 0],
      [10, 0],
      [-21, 31],
      [21, -31]
    ].map(([x, z]) => ({ x, z, cd: 0 })) : [];
    this.call = null;
    this.signalAt = 0;
    this.seed = seed;
    this.emit = emit;
    this.difficulty = difficulty;
    this.t = 0;
    this.next = 0;
    this.units = [];
    this.heroes = [];
    this.buildings = [];
    this.camps = [];
    this.cores = [];
    this.score = [0, 0];
    this.jobs = [];
    this.winner = null;
    this.wave = 0;
    this.nextWave = 0.7;
    this.buffs = [
      [0, 0],
      [0, 0]
    ];
    this.input = { x: 0, z: 0, fire: false, aim: null };
    this.autoplay = false;
    this.shots = [];
    this.n = 0;
    let lineup = [id, ...IDS.filter((k) => k !== id)], foes = IDS.filter((k) => k !== id);
    for (let team = 0; team < 2; team++) {
      let s = team ? -1 : 1;
      const teamSeats = seats?.slice(team * 5, team * 5 + 5);
      const spare = IDS.filter((k) => !teamSeats?.some((p) => p?.hero === k));
      let core = this.add(team, "core", ...BASE[team]);
      this.buildings.push(core);
      this.cores.push(core);
      TOWERS.forEach(
        (pair, l) => pair.forEach(([x, z], i) => {
          if (bridge && l !== 1) return;
          let u = this.add(team, "tower", s * x, s * z);
          u.lane = team ? 2 - l : l;
          u.outer = !!i;
          this.buildings.push(u);
        })
      );
      for (let j = 0; j < 5; j++) {
        const lane = bridge ? 1 : [1, 0, 2, 0, 2][j], a = s * [0, 1.08, -1.08, 0.56, -0.56][j] + Math.PI * 0.75;
        let u = this.add(
          team,
          seats ? teamSeats[j]?.hero ?? spare.shift() : team ? foes[j] : lineup[j],
          s * (-40 + Math.sin(a) * 4.7),
          s * (40 + Math.cos(a) * 4.7)
        );
        u.lane = lane;
        u.side = bridge ? [0, 4, -4, 2, -2][j] : j === 0 ? 0 : j > 2 ? 1.4 : -1.4;
        u.angle = a + (team ? Math.PI : 0);
        if (bridge) {
          u.lv = 3;
          u.atk += 20;
          u.hp = u.max += 228;
          u.gold = 800;
        }
        u.bot = seats ? !teamSeats[j] : team === 1 || j !== 0;
        if (seats && !u.bot) {
          u.input = { x: 0, z: 0, aim: null, fire: false };
          u.nick = teamSeats[j].name;
        }
        u.greed = this.rand();
        u.think = 0.1 * this.rand();
        if (team === 1 && !seats) {
          let f = [0.78, 1, 1.19][difficulty];
          u.atk *= f;
          u.max = u.hp = Math.round(u.max * f);
        }
        this.heroes.push(u);
      }
    }
    this.me = this.heroes[0];
    this.tactics = new Tactics(this, track, targetable);
    for (let [x, z, k] of bridge ? [] : CAMP) {
      let u = this.add(2, k, x, z);
      u.boss = ["dragon", "titan"].includes(k);
      this.camps.push(u);
    }
    this.locks();
  }
  rand() {
    this.seed = Math.imul(1664525, this.seed) + 1013904223 >>> 0;
    return this.seed / 4294967296;
  }
  add(t, k, x, z) {
    let u = unit(++this.next, t, k, x, z);
    u.bridge = this.bridge;
    this.units.push(u);
    return u;
  }
  event(type, data = {}) {
    this.emit({ type, ...data });
  }
  hint(msg, u = this.me) {
    this.event("hint", { msg, to: u.id });
  }
  fx(kind, p, color, r = 1, duration = 0.4, angle = 0, height = 1, extra = {}) {
    this.event("fx", { kind, x: p.x, z: p.z, color, r, duration, angle, height, ...extra });
  }
  later(delay, work) {
    this.jobs.push({ when: this.t + delay, work });
  }
  pose(u, pose, t) {
    u.pose = pose;
    u.anim = t;
    u.seq++;
  }
  locks() {
    for (let team = 0; team < 2; team++) {
      let towers = this.buildings.filter((u) => u.team === team && u.kind === "tower" && alive(u));
      for (let u of towers) u.locked = !u.outer && towers.some((v) => v.outer && u.lane === v.lane);
      this.buildings.find((u) => u.team === team && u.kind === "core").locked = (this.bridge ? [1] : [0, 1, 2]).every((l) => towers.some((v) => v.lane === l));
    }
  }
  waveSpawn() {
    this.wave++;
    this.nextWave = this.t + (this.bridge ? 10 : 16);
    let power = 1 + Math.min(this.t / 490, 1.7);
    for (let team = 0; team < 2; team++)
      for (let l = 0; l < 3; l++) {
        if (this.bridge && l !== 1) continue;
        let types2 = ["soldier", "soldier", "caster"];
        if (this.bridge || this.wave % 3 === 0 || this.t > 220) types2.push("siege");
        for (let j = 0; j < types2.length; j++) {
          let tr = track[l], s = team ? -1 : 1, start = team ? tr.length : 0;
          let off = [-1.06, 1.06, -0.48, 0.48][j], p = tr.at(start + s * [5.6, 5.6, 4, 2.3][j], off);
          let u = this.add(team, types2[j], p.x, p.z);
          if (this.bridge) {
            u.max *= 1.45;
            u.atk *= 1.4;
          }
          u.lane = l;
          u.side = off;
          if (!this.bridge && u.kind === "siege" && this.t > 240) {
            u.max *= 2.2;
            u.atk *= 1.65;
          }
          u.atk *= power;
          u.hp = u.max = Math.round(u.max * power);
        }
      }
    if (!this.bridge && this.t > 240 && !this.siege) {
      this.siege = true;
      this.event("banner", { title: "\u653B\u57CE\u53F7\u89D2", sub: "\u53CC\u65B9\u653B\u57CE\u8F66\u7684\u751F\u547D\u4E0E\u653B\u51FB\u5927\u5E45\u63D0\u5347" });
    }
    if (this.wave === 1)
      this.event("banner", {
        title: "\u5168\u519B\u51FA\u51FB",
        sub: this.bridge ? "\u51FB\u7834\u661F\u6838\u6216\u7387\u5148\u51FB\u8D25 35 \u540D\u654C\u519B\u82F1\u96C4" : "\u6CBF\u5175\u7EBF\u6467\u6BC1\u9632\u5FA1\u5854\uFF0C\u51FB\u7834\u654C\u65B9\u661F\u6838"
      });
  }
  buy(i, u = this.me) {
    let it = SHOP[i];
    if (!it || u.bag.includes(i) || u.bag.length >= 6 || it[2] > u.gold) return false;
    u.gold -= it[2];
    u.bag.push(i);
    for (let [k, v] of Object.entries(it[3])) {
      if (k === "hp") {
        u.max += v;
        if (alive(u)) u.hp += v;
      } else u[k] += v;
    }
    if (!u.bot) this.event("purchase", { to: u.id, msg: "\u83B7\u5F97 " + it[0] });
    return true;
  }
  sell(i, u = this.me) {
    let j = u.bag.indexOf(i);
    if (j === -1) return;
    u.bag.splice(j, 1);
    u.gold += Math.floor(SHOP[i][2] * 0.7);
    for (let [k, v] of Object.entries(SHOP[i][3]))
      if (k === "hp") {
        u.max -= v;
        u.hp = Math.min(u.hp, u.max);
      } else u[k] -= v;
    this.hint("\u5DF2\u51FA\u552E " + SHOP[i][0], u);
  }
  gain(u, xp, gold) {
    if (!alive(u)) return;
    u.gold += gold;
    if (gold >= 15 && !u.bot) this.event("label", { to: u.id, u, text: "\uFF0B" + gold + " \u91D1", color: "#ffdc70" });
    if (u.lv >= 12) return;
    u.xp += xp;
    if (u.xp >= u.required) {
      u.xp -= u.required;
      u.lv++;
      u.required += 64;
      u.max += 114;
      u.hp += 114;
      u.atk += 10;
      u.haste += 0.021;
      this.fx("pillar", u, "#ffe480", 1.5, 0.65, 0, 4);
      if (!u.bot)
        this.event("level", { to: u.id, u, msg: "\u5347\u81F3 " + u.lv + " \u7EA7" + (u.lv === 3 ? "  \xB7  \u7EC8\u6781\u6280\u80FD\u5DF2\u89E3\u9501" : "") });
    }
  }
  hit(a, b, amt, opt = {}) {
    if (this.winner != null || !targetable(a, b)) return;
    if (b.structure) {
      if (opt.skill) amt *= 0.36;
      if (a.kind === "siege") amt *= 1.75;
      if (!this.units.some((c) => c.creep && alive(c) && friend(a, c) && inRange(b, c, b.range + 1)))
        amt *= 0.18;
    }
    if (a.team !== 2 && this.buffs[a.team][0] > 0) amt *= 1.25;
    if (b.team !== 2 && this.buffs[b.team][1] > 0) amt *= 0.8;
    amt *= 1 - b.armor;
    if (opt.skill) amt *= 1 + a.amp;
    amt = Math.max(1, Math.round(amt));
    if (a.hero) {
      b.helpers.set(a, this.t);
      if (alive(a)) a.hp = Math.min(a.max, a.hp + amt * a.drain * (opt.skill ? 0.36 : 1));
    }
    if (!b.structure) {
      if (opt.stun && !b.boss) b.stun = Math.max(b.stun, opt.stun);
      if (opt.slow) b.slow = Math.max(b.slow, opt.slow);
    }
    if (b.shield > 0) {
      let absorb = Math.min(amt, b.shield);
      b.shield -= absorb;
      amt -= absorb;
    }
    b.hp = Math.max(0, b.hp - amt);
    b.hit = 0.12;
    if (b.neutral) {
      b.focus = a;
      b.aggro = 5;
    }
    if (b.recall > 0) {
      b.recall = 0;
      if (b.hero && !b.bot) this.hint("\u53D7\u5230\u653B\u51FB\uFF0C\u56DE\u57CE\u4E2D\u65AD", b);
    }
    if (a.hero && b.hero) {
      for (let u of this.buildings)
        if (alive(u) && friend(u, b) && inRange(u, a)) {
          u.focus = a;
          u.aggro = 2.3;
        }
    }
    if (a.hero && !a.bot || b.hero && !b.bot || opt.crit)
      this.event("damage", { a, b, amt, crit: opt.crit, skill: opt.skill });
    if (b.hp <= 0) this.kill(a, b);
  }
  kill(a, b) {
    this.pose(b, "Die", 1.1);
    b.run = false;
    b.dead = 0;
    b.focus = null;
    b.shield = 0;
    if (b.structure) {
      this.locks();
      this.fx("pillar", b, b.team ? red : blue, 3, 1, 0, 8);
      this.event("banner", {
        title: (b.team ? "\u654C\u65B9" : "\u6211\u65B9") + (b.kind === "core" ? "\u661F\u6838\u7834\u788E" : "\u9632\u5FA1\u5854\u5DF2\u88AB\u6467\u6BC1"),
        sub: b.team ? "\u5168\u961F\u83B7\u5F97 120 \u91D1\u5E01" : "\u6CE8\u610F\u9632\u5B88",
        bad: !b.team
      });
      for (let h of this.heroes) if (h.team !== b.team) h.gold += 120;
      if (b.kind === "core" && this.winner == null) {
        this.winner = a.team;
        this.event("over", { winner: this.winner });
      }
    } else if (b.hero) {
      b.respawn = 6 + b.lv * 1.13 + Math.min(6, this.t / 60);
      b.deaths++;
      let assists = [...b.helpers.keys()].filter((h) => this.t - b.helpers.get(h) < 7 && h.team !== b.team).sort((u, v) => b.helpers.get(v) - b.helpers.get(u));
      let slayer = a.hero ? a : assists[0] || a;
      if (slayer.team !== 2) this.score[slayer.team]++;
      if (this.bridge && this.score[slayer.team] >= 35 && this.winner == null) {
        this.winner = slayer.team;
        this.event("over", { winner: this.winner });
      }
      if (slayer.hero) {
        slayer.kills++;
        this.gain(slayer, 164, 218);
      }
      for (let h of assists)
        if (h !== slayer) {
          h.assists++;
          this.gain(h, 95, 97);
        }
      this.event("kill", { a: slayer, b });
    } else if (b.neutral) {
      b.respawn = b.boss ? 90 : 34;
      if (a.hero && alive(a)) {
        this.gain(a, b.boss ? 380 : 156, b.boss ? 380 : 125);
        a.hp = Math.min(a.max, a.hp + 0.18 * a.max);
      }
      if (b.boss) {
        let k = b.kind === "dragon" ? 0 : 1;
        this.buffs[a.team][k] = 65;
        for (let u of this.heroes) if (friend(a, u)) u.gold += 110;
        this.event("banner", {
          title: (a.team ? "\u654C\u65B9" : "\u6211\u65B9") + "\u83B7\u5F97" + buffNames[k],
          sub: k ? "\u5168\u961F\u51CF\u4F24 20% \xB7 \u6301\u7EED 65 \u79D2" : "\u5168\u961F\u4F24\u5BB3\u63D0\u9AD8 25% \xB7 \u6301\u7EED 65 \u79D2",
          bad: !!a.team
        });
      }
    } else {
      for (let u of this.heroes)
        if (friend(u, a) && d(u, b) < 15) this.gain(u, b.kind === "siege" ? 98 : 57, u === a ? 58 : 32);
    }
    b.helpers.clear();
    this.event("death", { u: b });
  }
  restart(u) {
    u.hp = u.max;
    u.dead = 0;
    u.stun = u.slow = u.attack = u.anim = u.boost = u.rage = u.recall = u.aggro = 0;
    u.focus = null;
    u.route = [];
    u.retreat = false;
    u.job = u.task = u.mark = u.intent = u.bypass = u.steerSample = u.destination = null;
    u.passSide = u.think = u.repath = 0;
    u.cd.fill(0);
    u.x = u.start.x;
    u.z = u.start.z;
    u.invul = u.hero ? 1.5 : 0;
    u.respawn = 0;
    u.seq++;
    if (u.hero) this.fx("ring", u, u.team ? red : blue, 2, 0.9);
  }
  shield(u, amt, t) {
    u.shield = Math.max(amt, u.shield);
    u.shieldTime = t;
  }
  closest(a, range, opts = {}) {
    let best = Infinity, result = null;
    for (let b of this.units) {
      if (!targetable(a, b) || b.neutral && !opts.jungle || opts.heroes && !b.hero) continue;
      let dx = b.x - a.x, dz = b.z - a.z;
      if (dx * dx + dz * dz > (range + b.r) ** 2) continue;
      let value = Math.sqrt(dx * dx + dz * dz) - b.r;
      if (opts.heroFirst && b.hero) value -= 6;
      if (opts.creepFirst && b.creep) value -= 14;
      if (opts.structureLast && b.structure) value += 6;
      if (opts.aim) value += Math.min(17, d(b, opts.aim)) * 1.7;
      if (value < best) {
        best = value;
        result = b;
      }
    }
    return result;
  }
  walk(u, p, speed, dt, nav = false) {
    if (!p) return;
    if (nav) {
      if (u.repath <= 0 || !u.goal || d(u.goal, p) > 2.5) {
        u.goal = point(p.x, p.z);
        u.repath = 0.57;
        u.route = path(u, p);
      }
      while (u.route.length && d(u, u.route[0]) < 0.38) u.route.shift();
      if (u.route.length && clear(u, p)) u.route.length = 0;
      if (u.route.length) p = u.route[0];
    }
    let l = d(p, u);
    if (l < 0.17) return;
    u.angle = face(u, p);
    let n = Math.min(l, speed * dt * (u.slow > 0 ? 0.54 : 1) * (u.boost > 0 ? 1.5 : 1));
    let steer = dir(u.angle);
    const adjusted = (u.creep || u.bot) && steerAroundHeroes(u, steer, this.heroes, this.buildings);
    if (adjusted) {
      steer = adjusted;
      u.angle = Math.atan2(steer.x, steer.z);
    } else {
      for (let tower of this.buildings) {
        if (tower.hp <= 0 || tower === p || Math.abs(tower.x - u.x) > 4 || Math.abs(tower.z - u.z) > 4)
          continue;
        let dist = d(tower, u), buffer = tower.r + u.r + 0.25;
        if (dist > buffer + 0.85) continue;
        let dv = vec(u, tower), dot = dv.x * steer.x + dv.z * steer.z;
        if (dot <= 0 || dist * Math.sqrt(Math.max(0, 1 - dot * dot)) >= buffer) continue;
        let cross = steer.z * dv.x - steer.x * dv.z;
        let sign2 = Math.abs(cross) > 0.035 ? Math.sign(cross) : u.side > 0 ? 1 : -1;
        let tangent = clamp(buffer / Math.max(0.01, dist), 0, 1), straight = Math.sqrt(1 - tangent * tangent);
        steer = point(dv.x * straight - sign2 * dv.z * tangent, dv.z * straight + sign2 * dv.x * tangent);
      }
    }
    let np = along(u, steer, n);
    move(u, np.x, np.z);
    u.run = true;
  }
  shoot(a, b) {
    if (a.attack > 0 || a.hero && a.anim > 0.26 && a.pose !== "Attack" || !targetable(a, b)) return;
    a.angle = face(a, b);
    a.attack = a.period / (1 + a.haste + (a.rage > 0 ? 0.85 : 0));
    this.pose(a, "Attack", Math.min(a.attack * 0.9, 0.64));
    let color = a.hero ? HEROES[a.kind].color : a.neutral ? "#ffb357" : a.team ? red : blue;
    let crit = this.rand() < a.crit, amt = a.atk * (crit ? 1.8 : 1);
    let impact = () => {
      if (!alive(b)) return;
      this.fx("burst", b, color, a.hero ? 1.15 : 0.61, 0.3, 0, 1, { y: b.top * 0.41 });
      this.hit(a, b, amt, { crit });
    };
    if (a.range < 4.1) {
      this.fx("slash", a, color, a.range * 1.12, 0.32, a.angle, 1, { y: a.hero ? 1 : 0.7 });
      this.later(0.14, () => {
        if (alive(a) && inRange(a, b, a.range + 1.35)) impact();
      });
    } else {
      let t = Math.max(0.14, d(a, b) / (a.structure ? 16 : 22));
      this.fx(
        a.kind === "frost" || a.kind === "caster" ? "arrow" : "bolt",
        a,
        color,
        a.structure ? 1.7 : a.creep ? 0.76 : 1.24,
        t,
        a.angle,
        1,
        { target: b, y: a.top * 0.63 }
      );
      this.later(t, impact);
    }
    if (a.hero && !a.bot) this.event("swing", { a, to: a.id });
  }
  aoe(a, p, r, amt, opt = {}) {
    for (let b of this.units)
      if (targetable(a, b) && inRange(p, b, r)) this.hit(a, b, amt, { skill: true, ...opt });
  }
  cast(i, u = this.me, enemy) {
    if (!alive(u) || u.stun > 0 || u.cd[i] > 0 || u.anim > 0.67 || u.anim > 0.31 && ["Skill", "Cast"].includes(u.pose))
      return false;
    let player = !u.bot && !this.autoplay;
    if (i === 2 && u.lv < 3) {
      if (player) this.hint("3 \u7EA7\u89E3\u9501\u7EC8\u6781\u6280\u80FD", u);
      return false;
    }
    u.recall = 0;
    let k = u.kind, h = HEROES[k], c = h.color, sk = h.skills[i][1], p = point(u.x, u.z);
    let b = enemy || this.closest(u, 10, { heroFirst: true, jungle: true, aim: player ? (u.input || this.input).aim : null });
    let target = b || player && (u.input || this.input).aim || along(u, dir(u.angle), 6);
    let v = vec(u, target), angle = face(u, target), q2 = along(u, v, Math.min(d(u, target), u.range > 5 ? 9.5 : 5));
    let power = u.atk + (u.lv - 1) * 3 + 24;
    let fx = (kind, pos, r, t, y = 1, a = angle, extras) => this.fx(kind, pos, c, r, t, a, y, extras);
    let circle = (pos, r, m, opt) => this.aoe(u, pos, r, m * power, opt);
    let dash = (n, vector = v) => {
      let start = point(u.x, u.z);
      for (let j = 0; j < n; j += 0.3) {
        let m = Math.min(0.3, n - j);
        move(u, u.x + m * vector.x, u.z + m * vector.z);
      }
      fx("lightning", start, 0.95, 0.34, 1, angle, { end: point(u.x, u.z), y: 1 });
      u.repath = 0;
    };
    let strike = (r, n, m, opt) => {
      for (let e of this.units)
        if (targetable(u, e)) {
          let l = clamp((e.x - p.x) * v.x + (e.z - p.z) * v.z, 0, n);
          if (d(along(p, v, l), e) < r + e.r) this.hit(u, e, m * power, { ...opt, skill: true });
        }
    };
    if (sk === "blades" && (!b || d(u, b) > 6.6)) {
      if (player) this.hint("\u8BF7\u9760\u8FD1\u76EE\u6807", u);
      return false;
    }
    u.cd[i] = h.skills[i][2] * (1 - u.cdr);
    u.angle = angle;
    this.pose(u, i === 2 ? "Ult" : i === 1 ? "Skill" : "Cast", i === 2 ? 1.04 : 0.59);
    this.event("cast", { u, i, c });
    switch (sk) {
      case "dash": {
        let n = b ? clamp(d(u, b) - 1, 1, 5.5) : 5.5;
        dash(n);
        strike(1.65, n + 1.3, 1.88, { slow: 1.4 });
        fx("slash", u, 3.4, 0.41, 1, angle, { y: 1 });
        fx("burst", u, 2, 0.38);
        break;
      }
      case "spin":
        this.shield(u, u.max * 0.19, 3.5);
        for (let j = 0; j < 2; j++)
          this.later(j * 0.34, () => {
            if (!alive(u)) return;
            circle(u, 4, 1.17);
            fx("ring", u, 4, 0.41);
            for (let s of [0, Math.PI]) fx("slash", u, 4, 0.42, 1, angle + s, { y: 1, spin: 3 });
          });
        break;
      case "sun":
        fx("ring", q2, 4.9, 0.62);
        this.later(0.39, () => {
          fx("pillar", q2, 4.8, 0.91, 11);
          fx("burst", q2, 5, 0.55);
          for (let e of this.units)
            if (targetable(u, e) && inRange(q2, e, 4.9))
              this.hit(u, e, power * (3.35 + (1 - e.hp / e.max) * 2.6), { skill: true, stun: 1.18 });
          this.event("boom", { p: q2 });
        });
        break;
      case "volley":
        for (let j = -3; j <= 3; j++) {
          let a = angle + j * 0.16;
          fx("arrow", p, 1.32, 0.43, 1, a, { end: along(p, dir(a), 11), y: 1.42 });
        }
        for (let e of this.units)
          if (targetable(u, e) && inRange(u, e, 11) && Math.cos(face(u, e) - angle) > 0.82)
            this.hit(u, e, power * 1.96, { skill: true, slow: 2.5 });
        break;
      case "wind":
        dash(4.7, dir(angle + Math.PI));
        u.rage = 4.2;
        fx("ring", p, 3, 0.65);
        break;
      case "ice":
        fx("ring", q2, 5, 4);
        for (let j = 0; j < 8; j++)
          this.later(0.18 + j * 0.5, () => {
            fx("ice", q2, 4.7, 0.84, 2.7, j);
            circle(q2, 5, 0.61, { slow: 1.5, stun: j ? 0 : 1.35 });
          });
        break;
      case "bolt": {
        let last = u, seen = /* @__PURE__ */ new Set(), next = b;
        for (let j = 0; j < 5 && next; j++) {
          let victim = next;
          seen.add(victim);
          fx("lightning", last, 1, 0.46, 1, angle, { end: point(victim.x, victim.z), y: 1.3 });
          this.hit(u, victim, power * (j ? 1.68 : 2.24), { skill: true, slow: 1.2 });
          fx("burst", victim, 1.5, 0.4);
          last = victim;
          next = this.units.filter((e) => targetable(u, e) && !seen.has(e) && inRange(last, e, 5)).sort((a, b2) => d(a, last) - d(b2, last))[0];
        }
        if (!b) fx("lightning", u, 1, 0.45, 1, angle, { end: q2, y: 1 });
        break;
      }
      case "ring":
        this.shield(u, u.max * 0.24, 4);
        circle(p, 4.5, 1.66, { stun: 1.34 });
        fx("ring", p, 4.5, 0.81);
        fx("pillar", p, 4, 0.46, 2.7);
        break;
      case "storm":
        fx("ring", q2, 4.7, 2.1);
        for (let j = 0; j < 5; j++)
          this.later(0.2 + j * 0.42, () => {
            let o = along(q2, dir(j * 2.4), 1.8);
            fx("lightning", o, 1.48, 0.42, 1, angle, { end: point(o.x + 0.5, o.z), y: 12, endY: 0 });
            fx("burst", o, 3.5, 0.48);
            circle(q2, 4.7, 1.04, { slow: 1, stun: j === 4 ? 1.3 : 0 });
          });
        break;
      case "hammer":
        strike(2, 5.6, 2, { stun: 1.27 });
        fx("slash", p, 4, 0.38);
        fx("ice", along(p, v, 3), 2.8, 0.75, 2.2);
        break;
      case "shield":
        for (let e of this.heroes)
          if (friend(u, e) && alive(e) && inRange(u, e, 5)) {
            this.shield(e, u.max * 0.16, 5);
            e.hp = Math.min(e.max, e.hp + u.max * 0.13);
          }
        fx("ring", p, 5, 0.88);
        break;
      case "quake":
        dash(Math.min(6, d(p, target)));
        this.shield(u, u.max * 0.27, 5);
        fx("burst", u, 5, 0.55);
        fx("ice", u, 5, 1, 3.5);
        fx("ring", u, 5, 1);
        circle(u, 5, 3.15, { stun: 2.1 });
        this.event("boom", { p: u });
        break;
      case "dagger":
        dash(clamp(d(p, target) - 0.75, 0, 5.8));
        circle(u, 2.9, 1.85, { slow: 1.7 });
        for (let a of [-1, 1]) fx("slash", u, 3, 0.46, 1, angle + a, { y: 1, spin: -a * 2.7 });
        break;
      case "moon":
        u.invul = 1.45;
        u.boost = 3;
        fx("ring", p, 3.9, 1.1);
        circle(p, 4, 1.46);
        fx("burst", p, 3, 0.5);
        break;
      case "blades":
        u.invul = 1.23;
        for (let j = 0; j < 5; j++)
          this.later(j * 0.21, () => {
            if (!alive(u)) return;
            let pos = along(b, dir(j * 2.4), 1.4);
            move(u, pos.x, pos.z);
            u.angle = face(u, b);
            fx("slash", u, 3.3, 0.34, 1, u.angle, { y: 1, spin: 1 });
            circle(b, 2.75, 1.05);
          });
        break;
      case "bomb":
        fx("bolt", p, 2, 0.33, 1, angle, { end: q2, y: 1.5 });
        this.later(0.31, () => {
          fx("burst", q2, 3.6, 0.61);
          fx("ring", q2, 3.6, 0.51);
          circle(q2, 3.6, 2.2, { slow: 1.8 });
        });
        break;
      case "rocket":
        dash(4.8, player ? v : dir(angle + Math.PI));
        fx("ring", p, 3.5, 2.6);
        for (let j = 0; j < 6; j++)
          this.later(0.43 * j, () => {
            fx("pillar", p, 3.4, 0.5, 1.45);
            circle(p, 3.5, 0.44);
          });
        break;
      case "rain":
        fx("ring", q2, 5, 3.1);
        for (let j = 0; j < 7; j++)
          this.later(0.19 + j * 0.41, () => {
            let o = along(q2, dir(j * 2.4), 2.25);
            fx("bolt", o, 2.4, 0.23, 1, angle, { end: point(o.x, o.z - 0.2), y: 10, endY: 0 });
            this.later(0.23, () => {
              fx("burst", o, 3.5, 0.45);
              fx("pillar", o, 2.3, 0.38, 4);
              circle(q2, 5, 0.69, { slow: 0.85 });
            });
          });
    }
    return true;
  }
  order(p, attack = false, u = this.me) {
    if (!alive(u)) return;
    u.recall = 0;
    u.focus = null;
    let b = attack ? this.units.filter((b2) => targetable(u, b2) && d(b2, p) < b2.r + 1.15).sort((a, b2) => d(a, p) - d(b2, p))[0] : null;
    if (b) u.focus = b;
    u.route = b ? [] : path(u, p);
    u.repath = 0;
    this.fx("ring", p, b ? red : blue, 1.1, 0.47);
  }
  rally(u = this.me) {
    if (this.winner != null || !alive(u)) return;
    let next = u.team ? "redSignalAt" : "signalAt";
    if (this.t < this[next]) {
      this.hint("\u96C6\u7ED3\u51B7\u5374\u4E2D \xB7 " + Math.ceil(this[next] - this.t) + " \u79D2", u);
      return;
    }
    let responders = this.heroes.filter((h) => h.team === u.team && h.bot && h.hp > h.max * 0.27).sort((a, b) => d(u, a) - d(u, b)).slice(0, 2);
    if (!responders.length && !this.networked) {
      this.hint("\u961F\u53CB\u6B63\u5728\u6062\u590D\uFF0C\u6682\u65F6\u65E0\u6CD5\u96C6\u7ED3", u);
      return;
    }
    this[u.team ? "redCall" : "call"] = { x: u.x, z: u.z, responders, until: this.t + 13 };
    this[next] = this.t + 34;
    this.hint(responders.length ? responders.map((h) => h.name).join("\u3001") + " \u6B63\u5728\u524D\u6765\u652F\u63F4" : "\u5DF2\u5411\u961F\u53CB\u53D1\u51FA\u96C6\u7ED3\u4FE1\u53F7", u);
    for (const h of this.heroes) if (h !== u && h.team === u.team && !h.bot) this.hint((u.nick || u.name) + " \u6B63\u5728\u547C\u53EB\u652F\u63F4\uFF0C\u8BF7\u770B\u5C0F\u5730\u56FE", h);
    this.fx("ring", u, "#f6c153", 3.2, 1.24);
    this.fx("pillar", u, "#ffeb65", 0.82, 0.95, 5.3);
  }
  potion(u = this.me) {
    if (alive(u) && u.heal <= 0) {
      u.hp = Math.min(u.max, u.hp + u.max * 0.28);
      u.heal = 35;
      this.fx("pillar", u, "#5affae", 1.25, 0.7, 3);
      if (!u.bot) this.hint("\u56DE\u590D 28% \u751F\u547D", u);
    }
  }
  back(u = this.me) {
    if (alive(u)) {
      u.recall = u.recall > 0 ? 0 : 3.5;
      u.route = [];
      u.focus = null;
    }
  }
  human(u, dt) {
    let { x, z, fire, aim } = u.input || this.input;
    if (x || z || fire) u.recall = 0;
    if (u.recall > 0) {
      u.recall -= dt;
      if (u.recall <= 0) {
        u.x = u.start.x;
        u.z = u.start.z;
        u.invul = 1.5;
        this.fx("pillar", u, blue, 1.65, 0.65, 5);
      }
      return;
    }
    if (x || z) {
      u.route = [];
      u.focus = null;
      this.walk(u, point(u.x + x, u.z + z), u.speed, dt);
    }
    if (u.focus && !targetable(u, u.focus)) {
      u.focus = null;
      u.route = [];
    }
    if (u.focus) {
      let b = u.focus;
      if (inRange(u, b)) this.shoot(u, b);
      else this.walk(u, b, u.speed, dt, true);
    } else {
      while (u.route.length && d(u, u.route[0]) < 0.36) u.route.shift();
      if (u.route.length) this.walk(u, u.route[0], u.speed, dt);
      if (u.attack <= 0 && fire) {
        let b = this.closest(u, u.range, { jungle: true, heroFirst: true, aim });
        if (b) this.shoot(u, b);
        else if (!u.run && u.route.length === 0) {
          let c = this.closest(u, u.range + 5, { jungle: true, heroFirst: true, aim });
          if (c) this.walk(u, c, u.speed, dt);
          else {
            let a = aim ? face(u, aim) : u.angle;
            u.angle = a;
            this.pose(u, "Attack", 0.45);
            u.attack = 0.54;
            if (u.range < 4) this.fx("slash", u, HEROES[u.kind].color, u.range, 0.32, a, 1, { y: 1 });
            else
              this.fx(u.kind === "frost" ? "arrow" : "bolt", u, HEROES[u.kind].color, 1, 0.39, a, 1, {
                y: 1.4,
                end: along(u, dir(a), u.range)
              });
          }
        }
      }
    }
  }
  thinkBot(u) {
    this.tactics.hero(u);
  }
  bot(u, dt) {
    if (u.think <= 0 || u.focus && !targetable(u, u.focus)) {
      u.think = 0.18 + this.rand() * 0.12;
      const i = buildFor(u.kind).find((i2) => !u.bag.includes(i2));
      if (i != null) this.buy(i, u);
      this.thinkBot(u);
    }
    const b = u.focus;
    if (b && targetable(u, b) && inRange(u, b)) {
      if (b.structure && !this.tactics.screened(u, b) && !this.tactics.finish(u, b)) {
        u.think = 0;
        return;
      }
      this.shoot(u, b);
      if (u.range < 4 && u.anim > 0.41) return;
    }
    if (u.destination && d(u, u.destination) > 0.38) {
      this.walk(u, detour(this, u, u.destination), u.speed, dt, true);
    }
  }
  ai(u, dt) {
    if (u.structure) {
      if (!targetable(u, u.focus) || !inRange(u, u.focus) || u.aggro <= 0 && u.focus.hero)
        u.focus = this.closest(u, u.range, { creepFirst: true });
      if (u.focus) this.shoot(u, u.focus);
      return;
    }
    if (u.neutral) {
      if (u.aggro <= 0 || !alive(u.focus) || d(u.start, u) > 8 || d(u.start, u.focus) > 13) u.focus = null;
      if (u.focus) {
        if (inRange(u, u.focus)) this.shoot(u, u.focus);
        else this.walk(u, u.focus, u.speed, dt);
      } else {
        if (d(u.start, u) > 0.3) this.walk(u, u.start, u.speed, dt);
        u.hp = Math.min(u.max, u.hp + u.max * 0.16 * dt);
      }
      return;
    }
    if (u.think <= 0 || u.focus && !targetable(u, u.focus)) {
      u.think = 0.21 + this.rand() * 0.13;
      this.tactics.creep(u);
    }
    if (targetable(u, u.focus) && inRange(u, u.focus)) {
      this.shoot(u, u.focus);
    } else if (u.destination) {
      const goal = detour(this, u, u.destination);
      this.walk(u, goal, u.speed, dt, !u.bridge && !clear(u, goal));
    }
  }
  step(dt) {
    if (this.winner != null) return;
    if (this.call?.until <= this.t) this.call = null;
    if (this.redCall?.until <= this.t) this.redCall = null;
    this.t += dt;
    this.n++;
    for (let buffs of this.buffs) for (let i = 0; i < 2; i++) buffs[i] = Math.max(0, buffs[i] - dt);
    if (this.t >= this.nextWave) this.waveSpawn();
    for (let pad of this.shrines) {
      if (pad.cd > 0) {
        pad.cd -= dt;
        continue;
      }
      let collector = this.heroes.find((h) => alive(h) && h.hp < h.max * 0.93 && d(h, pad) < 1.7);
      if (!collector) continue;
      pad.cd = 22;
      this.fx("pillar", pad, "#58ffbe", 2.3, 0.74, 0, 4.8);
      for (let h of this.heroes)
        if (alive(h) && friend(h, collector) && d(h, pad) < 5.3) {
          h.hp = Math.min(h.max, h.hp + h.max * 0.27);
          this.shield(h, h.max * 0.13, 3);
          if (!h.bot) this.hint("\u7B26\u9635\u6FC0\u6D3B \xB7 \u6062\u590D\u751F\u547D\u5E76\u83B7\u5F97\u62A4\u76FE", h);
        }
    }
    for (let i = this.jobs.length - 1; i >= 0; i--)
      if (this.t >= this.jobs[i].when) {
        let [job] = this.jobs.splice(i, 1);
        job.work();
      }
    this.tactics.update();
    for (let u of this.units) {
      u.run = false;
      if (u.hp <= 0) {
        u.dead += dt;
        if (u.respawn > 0 && (u.respawn -= dt) <= 0) this.restart(u);
        continue;
      }
      for (let k of timers) if (u[k] > 0) u[k] = Math.max(0, u[k] - dt);
      if (u.shield > 0 && (u.shieldTime -= dt) <= 0) u.shield = 0;
      if (u.hero) {
        this.gain(u, dt * (this.bridge ? 7 : 3.6), dt * (this.bridge ? 9 : 4.6));
        for (let i = 0; i < 3; i++) u.cd[i] = Math.max(0, u.cd[i] - dt);
        let home = d(u, this.cores[u.team]) < 8;
        u.hp = Math.min(u.max, u.hp + dt * (u.regen + (home ? u.max * 0.235 : 3.8)));
      }
      if (u.stun > 0 || u.anim > 0.74) continue;
      if (u.hero) {
        if (u.bot || this.autoplay) this.bot(u, dt);
        else this.human(u, dt);
      } else this.ai(u, dt);
    }
    if (this.n % 2 === 0) {
      for (let a of this.units)
        if (alive(a) && !a.structure && !a.neutral) {
          for (let b of this.units) {
            if (a === b || b.hp <= 0 || yieldsTo(a, b) || yieldsTo(b, a)) continue;
            const allies = friend(a, b) && !b.structure && (a.creep || a.bot && b.bot);
            const space = allies ? a.hero ? 0.49 : 0.28 : 0;
            let r = a.r + b.r + space;
            if (Math.abs(a.x - b.x) > r || Math.abs(a.z - b.z) > r) continue;
            let l = d(a, b);
            if (l >= r) continue;
            let f = vec(b, a);
            if (!l) f.x = a.id < b.id ? -1 : 1;
            let n = (r - l) * (b.structure ? 0.84 : space && l > r - space ? 0.24 : 0.36);
            move(a, a.x + f.x * n, a.z + f.z * n);
          }
        }
      this.units = this.units.filter((u) => !u.creep || u.dead < 0.72);
    }
    for (const u of this.heroes) if (u.bot && alive(u)) yieldToHeroes(u, this.heroes);
    for (const u of this.units) if (u.creep && alive(u)) yieldToHeroes(u, this.heroes);
  }
};

// online/protocol.js
var poses = ["Idle", "Run", "Attack", "Cast", "Skill", "Ult", "Die"];
var types = [...IDS, "core", "tower", "caster", "soldier", "siege", "wolf", "golem", "titan", "dragon"];
var q = (v) => Math.round(v * 100);
function packEvent(e) {
  const x = { ...e };
  for (const k of ["u", "a", "b", "target"]) if (x[k]?.id) x[k] = x[k].id;
  for (const k of ["end", "p"]) if (x[k]) x[k] = { x: x[k].x, z: x[k].z };
  return x;
}
function activeCall(c) {
  return c ? [q(c.x), q(c.z), q(c.until)] : null;
}
function snapshot(m, events) {
  const rows = m.units.map((u) => {
    let row = [
      u.id,
      types.indexOf(u.kind),
      u.team,
      q(u.x),
      q(u.z),
      q(u.angle),
      Math.ceil(u.hp),
      u.max,
      poses.indexOf(u.pose),
      u.seq,
      q(u.anim),
      u.run ? 1 : 0,
      q(Math.min(2, u.dead)),
      q(u.hit),
      u.locked ? 1 : 0,
      u.focus?.id || 0,
      q(u.stun)
    ];
    if (u.hero) row.push(
      u.lv,
      Math.floor(u.gold),
      u.bag,
      u.kills,
      u.deaths,
      u.assists,
      Math.floor(u.xp),
      u.required,
      u.cd.map(q),
      q(u.heal),
      q(u.recall),
      Math.round(u.shield),
      q(u.invul),
      q(u.slow),
      q(u.attack),
      q(u.respawn),
      u.bot ? 1 : 0,
      u.nick || "",
      u.bot ? TASK_KEYS.indexOf(u.task) : -1
    );
    return row;
  });
  return {
    op: "state",
    t: q(m.t),
    score: m.score,
    buffs: m.buffs.map((b) => b.map(q)),
    winner: m.winner,
    wave: m.wave,
    rows,
    calls: [activeCall(m.call), activeCall(m.redCall)],
    until: [q(m.signalAt), q(m.redSignalAt)],
    shrines: m.shrines.map((p) => [p.x, p.z, q(p.cd)]),
    events
  };
}

// online/server.mjs
var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var code = () => Array.from({ length: 7 }, () => ALPHABET[(0, import_node_crypto.randomInt)(ALPHABET.length)]).join("");
var name = (s) => typeof s === "string" ? Array.from(s.normalize("NFC").replace(/[^\p{L}\p{N} _-]/gu, "").trim()).slice(0, 9).join("") : "";
var point2 = (x, z) => Number.isFinite(x) && Number.isFinite(z) ? { x: clamp(x, -46.9, 46.9), z: clamp(z, -46.9, 46.9) } : null;
var stand = () => ({ x: 0, z: 0, fire: false, aim: null });
var text = (ws, x) => {
  if (ws?.readyState === import_websocket.default.OPEN) ws.send(typeof x === "string" ? x : JSON.stringify(x));
};
var fail = (ws, msg) => text(ws, { op: "error", msg });
function availableHero(room, team, wanted, except) {
  if (room.players.filter((p) => p !== except && p.team === team).length >= 5) return;
  let free = IDS.filter((k) => !room.players.some((p) => p !== except && p.team === team && p.hero === k));
  return free.includes(wanted) ? wanted : free[0];
}
function playerList(r) {
  return r.players.map(({ team, name: name2, hero, id, ready, ws, slot }) => ({ team, name: name2, hero, id, ready, connected: !!ws, slot }));
}
function lobby(r) {
  let data = { op: "room", code: r.code, owner: r.owner, bridge: r.bridge, phase: r.phase, players: playerList(r) };
  for (let p of r.players) text(p.ws, { ...data, me: p.id });
}
function memberName(r, n) {
  let base = name(n) || "\u65C5\u4EBA";
  let s = base, k = 1;
  while (r.players.some((p) => p.name === s)) s = base.slice(0, 7) + ++k;
  return s;
}
function restoreBot(r, p) {
  let u = r.match?.heroes[p.slot];
  if (!u) return;
  u.job = u.mark = u.task = u.destination = u.intent = u.bypass = u.steerSample = null;
  u.bot = true;
  u.input = stand();
  u.focus = null;
  u.route = [];
  u.recall = 0;
  u.think = 0;
  u.nick = "";
}
function attach(r, p, ws) {
  p.ws = ws;
  ws.room = r;
  ws.p = p;
  p.away = 0;
  p.last = Date.now();
  text(ws, { op: "ticket", code: r.code, token: p.token, id: p.id });
  if (!r.players.some((h) => h.id === r.owner && h.ws)) r.owner = p.id;
  if (r.match) {
    let u = r.match.heroes[p.slot];
    u.job = u.mark = u.task = u.destination = u.intent = u.bypass = u.steerSample = null;
    u.bot = false;
    u.input = stand();
    u.nick = p.name;
    u.route = [];
    u.focus = null;
  }
  lobby(r);
  if (r.match) text(ws, snapshot(r.match, []));
}
function remove(r, p, permanent = false) {
  restoreBot(r, p);
  if (p.ws) {
    p.ws.room = null;
    p.ws.p = null;
  }
  p.ws = null;
  p.away = Date.now();
  p.ready = false;
  if (permanent) r.players = r.players.filter((k) => k !== p);
  if (p.id === r.owner) r.owner = r.players.find((k) => k.ws)?.id || r.players[0]?.id;
  lobby(r);
}
function begin(r) {
  let seats = Array(10).fill(null);
  for (let t = 0; t < 2; t++) r.players.filter((p) => p.team === t).forEach((p, i) => {
    p.slot = t * 5 + i;
    seats[p.slot] = { hero: p.hero, name: p.name };
  });
  r.events = [];
  r.phase = "game";
  r.nextTick = performance.now() + 650;
  r.match = new Match("sun", 1, (e) => r.events.push(packEvent(e)), (0, import_node_crypto.randomInt)(1, 1e8), r.bridge, seats);
  lobby(r);
  let first = snapshot(r.match, []);
  for (let p of r.players) text(p.ws, first);
}
function execute(u, m, k, a) {
  if (k === "skill" && Number.isInteger(a) && a >= 0 && a <= 2) m.cast(a, u);
  if (k === "clear") {
    u.focus = null;
    u.route = [];
  }
  if (k === "back") m.back(u);
  if (k === "heal") m.potion(u);
  if (k === "rally") m.rally(u);
  if (k === "move" && Array.isArray(a) && point2(a[0], a[1])) m.order(point2(a[0], a[1]), a[2] === true, u);
  if (Number.isInteger(a) && a >= 0 && a < SHOP.length) {
    if (k === "buy") m.buy(a, u);
    if (k === "sell") m.sell(a, u);
  }
}
function message(ws, d2, rooms) {
  if (!d2 || typeof d2 !== "object" || Array.isArray(d2)) return;
  let { op } = d2, r = ws.room, p = ws.p;
  if (op === "ping") {
    text(ws, { op: "pong", at: Number(d2.at) || 0 });
    return;
  }
  if (!p) {
    if (!["join", "create", "resume"].includes(op)) return;
    if (op === "create") {
      if (rooms.size >= 12) return fail(ws, "\u623F\u95F4\u6570\u91CF\u5DF2\u6EE1");
      let key2 = code();
      while (rooms.has(key2)) key2 = code();
      r = { code: key2, bridge: !!d2.bridge, owner: 1, nextId: 1, phase: "lobby", players: [] };
      rooms.set(key2, r);
    } else {
      r = rooms.get(String(d2.code).trim().toUpperCase());
      if (!r) return fail(ws, "\u623F\u95F4\u4E0D\u5B58\u5728\u6216\u5DF2\u5173\u95ED");
    }
    if (op === "resume") {
      let returning = r.players.find((h) => h.token === d2.token);
      if (!returning) return fail(ws, "\u91CD\u8FDE\u5E2D\u4F4D\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u52A0\u5165");
      if (returning.ws) {
        let old = returning.ws;
        old.p = old.room = null;
        old.close(4009, "another tab");
      }
      attach(r, returning, ws);
      return;
    }
    if (r.phase !== "lobby") return fail(ws, "\u672C\u5C40\u5DF2\u7ECF\u5F00\u59CB\uFF0C\u8BF7\u7B49\u623F\u4E3B\u8FD4\u56DE\u623F\u95F4");
    if (r.players.length >= 10) return fail(ws, "\u623F\u95F4\u5DF2\u7ECF\u6EE1\u5458");
    let side = d2.team === 1 ? 1 : 0;
    let hero = availableHero(r, side, d2.hero);
    if (!hero) {
      side = 1 - side;
      hero = availableHero(r, side, d2.hero);
    }
    p = { id: r.nextId++, team: side, hero, name: memberName(r, d2.name), ready: false, token: (0, import_node_crypto.randomBytes)(20).toString("base64url") };
    r.players.push(p);
    attach(r, p, ws);
    return;
  }
  if (op === "leave") {
    remove(r, p, true);
    if (!r.players.length) rooms.delete(r.code);
    text(ws, { op: "left" });
    return;
  }
  if (r.phase === "game") {
    let u = r.match.heroes[p.slot];
    if (op === "input" && Array.isArray(d2.controls)) {
      let [x, z, a, b, c] = d2.controls;
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      u.input = { x: clamp(x, -1, 1), z: clamp(z, -1, 1), fire: a === 1, aim: point2(b, c) };
      p.last = Date.now();
    }
    if (op === "act" && ws.acts++ < 26) execute(u, r.match, d2.k, d2.a);
    return;
  }
  const host2 = p.id === r.owner;
  if (op === "reset" && host2 && r.phase === "end") {
    r.phase = "lobby";
    r.match = null;
    r.players = r.players.filter((q2) => q2.ws);
    for (let q2 of r.players) {
      q2.slot = null;
      q2.ready = false;
    }
    lobby(r);
    return;
  }
  if (r.phase !== "lobby") return;
  if (op === "hero") {
    if (!IDS.includes(d2.hero)) return;
    if (availableHero(r, p.team, d2.hero, p) !== d2.hero) return fail(ws, "\u8FD9\u4F4D\u82F1\u96C4\u5DF2\u7531\u961F\u53CB\u9009\u62E9");
    p.hero = d2.hero;
    p.ready = false;
  } else if (op === "side") {
    let hero = availableHero(r, 1 - p.team, p.hero, p);
    if (!hero) return fail(ws, "\u53E6\u4E00\u961F\u5DF2\u6709\u4E94\u540D\u73A9\u5BB6");
    p.hero = hero;
    p.team = 1 - p.team;
    p.ready = false;
  } else if (op === "map" && host2) {
    r.bridge = !!d2.bridge;
    for (let q2 of r.players) q2.ready = false;
  } else if (op === "ready") p.ready = !!d2.value;
  else if (op === "begin" && host2) {
    let present = r.players.filter((q2) => q2.ws);
    if (present.length < 2) return fail(ws, "\u81F3\u5C11\u4E24\u4F4D\u771F\u4EBA\u624D\u80FD\u5F00\u542F\u8054\u673A\u5BF9\u5C40");
    if (present.some((q2) => q2 !== p && !q2.ready)) return fail(ws, "\u8BF7\u7B49\u5F85\u5176\u4ED6\u73A9\u5BB6\u51C6\u5907");
    r.players = present;
    begin(r);
    return;
  } else return;
  lobby(r);
}
function lanAddress() {
  let interfaces = import_node_os.default.networkInterfaces();
  let get = (n) => interfaces[n]?.find((o) => !o.internal && o.family === "IPv4" && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(o.address))?.address;
  const options = ["en0", "en1", ...Object.keys(interfaces).filter((n) => !/^utun|^awdl|^bridge|^llw/.test(n))];
  return options.map(get).find(Boolean) || "127.0.0.1";
}
async function listen({ host: host2 = lanAddress(), port: port2 = 48773, file: file2 = "index.html", speed = 1 } = {}) {
  const page = Buffer.from(import_node_fs.default.readFileSync(file2, "utf8").replace("<html ", '<html data-lan="true" '));
  const rooms = /* @__PURE__ */ new Map(), marker = "Starfall LAN 2";
  const server = import_node_http.default.createServer((req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Frame-Options", "DENY");
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405);
      res.end();
      return;
    }
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "text/plain" });
      res.end(marker);
      return;
    }
    if (req.url === "/favicon.ico") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.url !== "/") {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": page.length });
    res.end(req.method === "HEAD" ? void 0 : page);
  });
  const wss = new import_websocket_server.default({ noServer: true, maxPayload: 2048, perMessageDeflate: { threshold: 640, zlibDeflateOptions: { level: 2 } } });
  server.on("upgrade", (req, socket, head) => {
    const origin = req.headers.origin;
    if (req.url !== "/play" || wss.clients.size >= 60 || req.headers.host !== host2 + ":" + server.address().port || origin && origin !== "http://" + req.headers.host) {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws));
  });
  wss.on("connection", (ws) => {
    ws.ok = true;
    ws.acts = ws.count = 0;
    ws.on("error", () => {
    });
    ws.on("pong", () => ws.ok = true);
    ws.on("close", () => {
      if (ws.room && ws.p && ws.p.ws === ws) remove(ws.room, ws.p);
    });
    ws.on("message", (payload, binary) => {
      if (++ws.count > 130 || binary) {
        ws.close(1008);
        return;
      }
      let obj;
      try {
        obj = JSON.parse(payload.toString());
      } catch {
        return;
      }
      message(ws, obj, rooms);
    });
  });
  let seconds = 0;
  const health = setInterval(() => {
    const ping = ++seconds % 8 === 0;
    for (let ws of wss.clients) {
      ws.count = ws.acts = 0;
      if (!ping) continue;
      if (!ws.ok) ws.terminate();
      else if (ws.readyState === 1) {
        ws.ok = false;
        ws.ping();
      }
    }
    for (let [key2, r] of rooms) {
      for (let p of [...r.players]) if (!p.ws && Date.now() - p.away > 9e4) remove(r, p, true);
      if (!r.players.length) rooms.delete(key2);
    }
  }, 1e3);
  const ticker = setInterval(() => {
    const now = performance.now();
    for (let r of rooms.values()) {
      if (r.phase !== "game" || now < r.nextTick) continue;
      let m = r.match;
      for (let p of r.players) if (p.ws && Date.now() - p.last > 840) m.heroes[p.slot].input = stand();
      let last = m.n, loop = 0;
      while (r.nextTick <= now && loop++ < Math.max(6, speed * 2) && m.winner == null) {
        m.step(1 / 30);
        r.nextTick += 1e3 / (30 * speed);
      }
      if (now - r.nextTick > 240) r.nextTick = now;
      if (Math.floor(last / 2) === Math.floor(m.n / 2) && m.winner == null) continue;
      let pack = JSON.stringify(snapshot(m, r.events));
      r.events = [];
      for (let p of r.players) if (p.ws && (m.winner != null || p.ws.bufferedAmount < 18e4)) text(p.ws, pack);
      if (m.winner != null) {
        r.phase = "end";
        lobby(r);
      }
    }
  }, 8);
  const stop = () => {
    clearInterval(ticker);
    clearInterval(health);
    for (let ws of wss.clients) ws.terminate();
    wss.close();
    server.closeAllConnections();
    server.close();
  };
  try {
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(port2, host2, resolve);
    });
  } catch (e) {
    stop();
    throw e;
  }
  return { url: "http://" + host2 + ":" + server.address().port + "/", stop, rooms, server };
}

// online/launch.mjs
var import_node_child_process = require("node:child_process");
var import_node_fs2 = require("node:fs");
var import_node_path = __toESM(require("node:path"), 1);
var folder = import_node_path.default.dirname(process.argv[1]);
var file = import_node_path.default.join(folder, "index.html");
var host = lanAddress();
var port = 48773;
var serverUrl = "http://" + host + ":" + port + "/";
function show() {
  console.log("\n\u661F\u9619\u6218\u7EAA \u2161  \xB7  LAN \u8054\u673A\u5927\u5385\n");
  console.log("\u540C\u4E00\u5C40\u57DF\u7F51\u7684\u670B\u53CB\u53EF\u6253\u5F00  " + serverUrl);
  if (host === "127.0.0.1") console.log("\u672A\u627E\u5230\u5C40\u57DF\u7F51 IPv4 \u5730\u5740\u3002\u8FDE\u4E0A Wi-Fi \u6216\u6709\u7EBF\u7F51\u7EDC\u540E\u91CD\u65B0\u542F\u52A8\u3002");
  if (process.argv.includes("--open") && process.platform === "darwin") {
    const args = (0, import_node_fs2.existsSync)("/Applications/Google Chrome.app") ? ["-a", "Google Chrome", serverUrl] : [serverUrl];
    (0, import_node_child_process.spawn)("/usr/bin/open", args, { stdio: "ignore", detached: true }).unref();
  }
}
async function run() {
  let handle;
  try {
    handle = await listen({ host, port, file });
  } catch (e) {
    if (e.code === "EADDRINUSE") {
      let identity = await fetch(serverUrl + "health", { signal: AbortSignal.timeout(2200) }).then((r) => r.text()).catch(() => "");
      if (identity === "Starfall LAN 2") {
        show();
        console.log("\u5DF2\u6709\u8054\u673A\u670D\u52A1\u6B63\u5728\u8FD0\u884C\u3002");
        return;
      }
    }
    throw e;
  }
  show();
  console.log("\u4E0D\u8981\u5173\u95ED\u6B64\u7A97\u53E3\u3002\u6309 Control + C \u6216\u53CC\u51FB\u300C\u5173\u95ED\u5C40\u57DF\u7F51.command\u300D\u505C\u6B62\u670D\u52A1\u3002");
  const pid = import_node_path.default.join(folder, ".starfall-server.pid");
  try {
    (0, import_node_fs2.writeFileSync)(pid, String(process.pid));
  } catch {
  }
  let stopping = false;
  const stop = () => {
    if (stopping) return;
    stopping = true;
    handle.stop();
    try {
      if ((0, import_node_fs2.readFileSync)(pid, "utf8").trim() === String(process.pid)) (0, import_node_fs2.unlinkSync)(pid);
    } catch {
    }
    console.log("\u5C40\u57DF\u7F51\u670D\u52A1\u5DF2\u5173\u95ED");
  };
  for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, stop);
}
run().catch((e) => {
  console.error("\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u548C\u7AEF\u53E3 48773\u3002", e.message);
  process.exitCode = 1;
});
