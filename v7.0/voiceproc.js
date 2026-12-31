/* RNNoise: BSD licence, xiph.org. WebAssembly build: Jitsi, Apache 2.0. See voice/LICENSE.txt */

var createRNNWasmModule = (() => {
  var _scriptDir = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : undefined;
  
  return (
function(createRNNWasmModule) {
  createRNNWasmModule = createRNNWasmModule || {};

null;

var Module = typeof createRNNWasmModule != "undefined" ? createRNNWasmModule : {};

var readyPromiseResolve, readyPromiseReject;

Module["ready"] = new Promise(function(resolve, reject) {
 readyPromiseResolve = resolve;
 readyPromiseReject = reject;
});

var moduleOverrides = Object.assign({}, Module);

var arguments_ = [];

var thisProgram = "./this.program";

var quit_ = (status, toThrow) => {
 throw toThrow;
};

var ENVIRONMENT_IS_WEB = typeof window == "object";

var ENVIRONMENT_IS_WORKER = typeof importScripts == "function";

var ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";

var scriptDirectory = "";

function locateFile(path) {
 if (Module["locateFile"]) {
  return Module["locateFile"](path, scriptDirectory);
 }
 return scriptDirectory + path;
}

var read_, readAsync, readBinary, setWindowTitle;

if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
 if (ENVIRONMENT_IS_WORKER) {
  scriptDirectory = self.location.href;
 } else if (typeof document != "undefined" && document.currentScript) {
  scriptDirectory = document.currentScript.src;
 }
 if (_scriptDir) {
  scriptDirectory = _scriptDir;
 }
 if (scriptDirectory.indexOf("blob:") !== 0) {
  scriptDirectory = scriptDirectory.substr(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1);
 } else {
  scriptDirectory = "";
 }
 {
  read_ = url => {
   var xhr = new XMLHttpRequest();
   xhr.open("GET", url, false);
   xhr.send(null);
   return xhr.responseText;
  };
  if (ENVIRONMENT_IS_WORKER) {
   readBinary = url => {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, false);
    xhr.responseType = "arraybuffer";
    xhr.send(null);
    return new Uint8Array(xhr.response);
   };
  }
  readAsync = (url, onload, onerror) => {
   var xhr = new XMLHttpRequest();
   xhr.open("GET", url, true);
   xhr.responseType = "arraybuffer";
   xhr.onload = () => {
    if (xhr.status == 200 || xhr.status == 0 && xhr.response) {
     onload(xhr.response);
     return;
    }
    onerror();
   };
   xhr.onerror = onerror;
   xhr.send(null);
  };
 }
 setWindowTitle = title => document.title = title;
} else {}

var out = Module["print"] || console.log.bind(console);

var err = Module["printErr"] || console.warn.bind(console);

Object.assign(Module, moduleOverrides);

moduleOverrides = null;

if (Module["arguments"]) arguments_ = Module["arguments"];

if (Module["thisProgram"]) thisProgram = Module["thisProgram"];

if (Module["quit"]) quit_ = Module["quit"];

var wasmBinary;

if (Module["wasmBinary"]) wasmBinary = Module["wasmBinary"];

var noExitRuntime = Module["noExitRuntime"] || true;

if (typeof WebAssembly != "object") {
 abort("no native wasm support detected");
}

var wasmMemory;

var ABORT = false;

var EXITSTATUS;

var buffer, HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAPF64;

function updateGlobalBufferAndViews(buf) {
 buffer = buf;
 Module["HEAP8"] = HEAP8 = new Int8Array(buf);
 Module["HEAP16"] = HEAP16 = new Int16Array(buf);
 Module["HEAP32"] = HEAP32 = new Int32Array(buf);
 Module["HEAPU8"] = HEAPU8 = new Uint8Array(buf);
 Module["HEAPU16"] = HEAPU16 = new Uint16Array(buf);
 Module["HEAPU32"] = HEAPU32 = new Uint32Array(buf);
 Module["HEAPF32"] = HEAPF32 = new Float32Array(buf);
 Module["HEAPF64"] = HEAPF64 = new Float64Array(buf);
}

var INITIAL_MEMORY = Module["INITIAL_MEMORY"] || 16777216;

var wasmTable;

var __ATPRERUN__ = [];

var __ATINIT__ = [];

var __ATPOSTRUN__ = [];

var runtimeInitialized = false;

function preRun() {
 if (Module["preRun"]) {
  if (typeof Module["preRun"] == "function") Module["preRun"] = [ Module["preRun"] ];
  while (Module["preRun"].length) {
   addOnPreRun(Module["preRun"].shift());
  }
 }
 callRuntimeCallbacks(__ATPRERUN__);
}

function initRuntime() {
 runtimeInitialized = true;
 callRuntimeCallbacks(__ATINIT__);
}

function postRun() {
 if (Module["postRun"]) {
  if (typeof Module["postRun"] == "function") Module["postRun"] = [ Module["postRun"] ];
  while (Module["postRun"].length) {
   addOnPostRun(Module["postRun"].shift());
  }
 }
 callRuntimeCallbacks(__ATPOSTRUN__);
}

function addOnPreRun(cb) {
 __ATPRERUN__.unshift(cb);
}

function addOnInit(cb) {
 __ATINIT__.unshift(cb);
}

function addOnPostRun(cb) {
 __ATPOSTRUN__.unshift(cb);
}

var runDependencies = 0;

var runDependencyWatcher = null;

var dependenciesFulfilled = null;

function addRunDependency(id) {
 runDependencies++;
 if (Module["monitorRunDependencies"]) {
  Module["monitorRunDependencies"](runDependencies);
 }
}

function removeRunDependency(id) {
 runDependencies--;
 if (Module["monitorRunDependencies"]) {
  Module["monitorRunDependencies"](runDependencies);
 }
 if (runDependencies == 0) {
  if (runDependencyWatcher !== null) {
   clearInterval(runDependencyWatcher);
   runDependencyWatcher = null;
  }
  if (dependenciesFulfilled) {
   var callback = dependenciesFulfilled;
   dependenciesFulfilled = null;
   callback();
  }
 }
}

function abort(what) {
 {
  if (Module["onAbort"]) {
   Module["onAbort"](what);
  }
 }
 what = "Aborted(" + what + ")";
 err(what);
 ABORT = true;
 EXITSTATUS = 1;
 what += ". Build with -sASSERTIONS for more info.";
 var e = new WebAssembly.RuntimeError(what);
 readyPromiseReject(e);
 throw e;
}

var dataURIPrefix = "data:application/octet-stream;base64,";

function isDataURI(filename) {
 return filename.startsWith(dataURIPrefix);
}

var wasmBinaryFile;

wasmBinaryFile = "rnnoise.wasm";

if (!isDataURI(wasmBinaryFile)) {
 wasmBinaryFile = locateFile(wasmBinaryFile);
}

function getBinary(file) {
 try {
  if (file == wasmBinaryFile && wasmBinary) {
   return new Uint8Array(wasmBinary);
  }
  if (readBinary) {
   return readBinary(file);
  } else {
   throw "both async and sync fetching of the wasm failed";
  }
 } catch (err) {
  abort(err);
 }
}

function getBinaryPromise() {
 if (!wasmBinary && (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER)) {
  if (typeof fetch == "function") {
   return fetch(wasmBinaryFile, {
    credentials: "same-origin"
   }).then(function(response) {
    if (!response["ok"]) {
     throw "failed to load wasm binary file at '" + wasmBinaryFile + "'";
    }
    return response["arrayBuffer"]();
   }).catch(function() {
    return getBinary(wasmBinaryFile);
   });
  }
 }
 return Promise.resolve().then(function() {
  return getBinary(wasmBinaryFile);
 });
}

function createWasm() {
 var info = {
  "a": asmLibraryArg
 };
 function receiveInstance(instance, module) {
  var exports = instance.exports;
  Module["asm"] = exports;
  wasmMemory = Module["asm"]["c"];
  updateGlobalBufferAndViews(wasmMemory.buffer);
  wasmTable = Module["asm"]["k"];
  addOnInit(Module["asm"]["d"]);
  removeRunDependency("wasm-instantiate");
 }
 addRunDependency("wasm-instantiate");
 function receiveInstantiationResult(result) {
  receiveInstance(result["instance"]);
 }
 function instantiateArrayBuffer(receiver) {
  return getBinaryPromise().then(function(binary) {
   return WebAssembly.instantiate(binary, info);
  }).then(function(instance) {
   return instance;
  }).then(receiver, function(reason) {
   err("failed to asynchronously prepare wasm: " + reason);
   abort(reason);
  });
 }
 function instantiateAsync() {
  if (!wasmBinary && typeof WebAssembly.instantiateStreaming == "function" && !isDataURI(wasmBinaryFile) && typeof fetch == "function") {
   return fetch(wasmBinaryFile, {
    credentials: "same-origin"
   }).then(function(response) {
    var result = WebAssembly.instantiateStreaming(response, info);
    return result.then(receiveInstantiationResult, function(reason) {
     err("wasm streaming compile failed: " + reason);
     err("falling back to ArrayBuffer instantiation");
     return instantiateArrayBuffer(receiveInstantiationResult);
    });
   });
  } else {
   return instantiateArrayBuffer(receiveInstantiationResult);
  }
 }
 if (Module["instantiateWasm"]) {
  try {
   var exports = Module["instantiateWasm"](info, receiveInstance);
   return exports;
  } catch (e) {
   err("Module.instantiateWasm callback failed with error: " + e);
   return false;
  }
 }
 instantiateAsync().catch(readyPromiseReject);
 return {};
}

function callRuntimeCallbacks(callbacks) {
 while (callbacks.length > 0) {
  var callback = callbacks.shift();
  if (typeof callback == "function") {
   callback(Module);
   continue;
  }
  var func = callback.func;
  if (typeof func == "number") {
   if (callback.arg === undefined) {
    getWasmTableEntry(func)();
   } else {
    getWasmTableEntry(func)(callback.arg);
   }
  } else {
   func(callback.arg === undefined ? null : callback.arg);
  }
 }
}

function getWasmTableEntry(funcPtr) {
 return wasmTable.get(funcPtr);
}

function _emscripten_memcpy_big(dest, src, num) {
 HEAPU8.copyWithin(dest, src, src + num);
}

function getHeapMax() {
 return 2147483648;
}

function emscripten_realloc_buffer(size) {
 try {
  wasmMemory.grow(size - buffer.byteLength + 65535 >>> 16);
  updateGlobalBufferAndViews(wasmMemory.buffer);
  return 1;
 } catch (e) {}
}

function _emscripten_resize_heap(requestedSize) {
 var oldSize = HEAPU8.length;
 requestedSize = requestedSize >>> 0;
 var maxHeapSize = getHeapMax();
 if (requestedSize > maxHeapSize) {
  return false;
 }
 let alignUp = (x, multiple) => x + (multiple - x % multiple) % multiple;
 for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
  var overGrownHeapSize = oldSize * (1 + .2 / cutDown);
  overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
  var newSize = Math.min(maxHeapSize, alignUp(Math.max(requestedSize, overGrownHeapSize), 65536));
  var replacement = emscripten_realloc_buffer(newSize);
  if (replacement) {
   return true;
  }
 }
 return false;
}

var asmLibraryArg = {
 "b": _emscripten_memcpy_big,
 "a": _emscripten_resize_heap
};

var asm = createWasm();

var ___wasm_call_ctors = Module["___wasm_call_ctors"] = function() {
 return (___wasm_call_ctors = Module["___wasm_call_ctors"] = Module["asm"]["d"]).apply(null, arguments);
};

var _rnnoise_init = Module["_rnnoise_init"] = function() {
 return (_rnnoise_init = Module["_rnnoise_init"] = Module["asm"]["e"]).apply(null, arguments);
};

var _rnnoise_create = Module["_rnnoise_create"] = function() {
 return (_rnnoise_create = Module["_rnnoise_create"] = Module["asm"]["f"]).apply(null, arguments);
};

var _malloc = Module["_malloc"] = function() {
 return (_malloc = Module["_malloc"] = Module["asm"]["g"]).apply(null, arguments);
};

var _rnnoise_destroy = Module["_rnnoise_destroy"] = function() {
 return (_rnnoise_destroy = Module["_rnnoise_destroy"] = Module["asm"]["h"]).apply(null, arguments);
};

var _free = Module["_free"] = function() {
 return (_free = Module["_free"] = Module["asm"]["i"]).apply(null, arguments);
};

var _rnnoise_process_frame = Module["_rnnoise_process_frame"] = function() {
 return (_rnnoise_process_frame = Module["_rnnoise_process_frame"] = Module["asm"]["j"]).apply(null, arguments);
};

var calledRun;

dependenciesFulfilled = function runCaller() {
 if (!calledRun) run();
 if (!calledRun) dependenciesFulfilled = runCaller;
};

function run(args) {
 args = args || arguments_;
 if (runDependencies > 0) {
  return;
 }
 preRun();
 if (runDependencies > 0) {
  return;
 }
 function doRun() {
  if (calledRun) return;
  calledRun = true;
  Module["calledRun"] = true;
  if (ABORT) return;
  initRuntime();
  readyPromiseResolve(Module);
  if (Module["onRuntimeInitialized"]) Module["onRuntimeInitialized"]();
  postRun();
 }
 if (Module["setStatus"]) {
  Module["setStatus"]("Running...");
  setTimeout(function() {
   setTimeout(function() {
    Module["setStatus"]("");
   }, 1);
   doRun();
  }, 1);
 } else {
  doRun();
 }
}

Module["run"] = run;

if (Module["preInit"]) {
 if (typeof Module["preInit"] == "function") Module["preInit"] = [ Module["preInit"] ];
 while (Module["preInit"].length > 0) {
  Module["preInit"].pop()();
 }
}

run();


  return createRNNWasmModule.ready
}
);
})();

// ---- The Tenner Bar's part. Your microphone comes in here before anybody hears it. RNNoise (xiph.org, packed by Jitsi, Apache 2.0)
// says how likely each hundredth of a second is to be a voice and takes the other noises out. Then: silence between words, and
// everybody brought to about the same loudness, slowly, so a shout is still a shout.
const N=480,TARGET=-27,LAG=9;
// RNNoise only knows voices at about 48 thousand slices a second. Some headsets and sound cards run at two or four times that, so
// for those the sound is thinned out before it goes in and filled back in afterwards.
const UP=Math.max(1,Math.round(sampleRate/48000)),TAPS=UP>1?16*UP+1:0,FIR=new Float32Array(TAPS);
if(UP>1){let s=0;const m=(TAPS-1)/2,f=.45/UP;for(let i=0;i<TAPS;i++){const x=i-m,w=.5-.5*Math.cos(2*Math.PI*(i+.5)/TAPS);FIR[i]=(x?Math.sin(2*Math.PI*f*x)/(Math.PI*x):2*f)*w;s+=FIR[i]}for(let i=0;i<TAPS;i++)FIR[i]/=s}
class Clean extends AudioWorkletProcessor{
 constructor(o){super();const p=o.processorOptions||{};this.sens=p.sens??.5;this.nr=p.nr!==false;const kn=Number.isFinite(p.ref);this.ref=kn?p.ref:-40;this.seen=kn?400:0;this.near=this.ref;this.was=-99;this.low=0;this.high=0;this.fix=0;this.pk=0;this.i=0;this.in=new Float32Array(N);this.q=[];for(let k=0;k<LAG+2;k++)this.q.push(new Float32Array(N));this.o=0;this.cur=this.q.shift();this.run=0;this.hold=0;this.gate=0;this.gain=this.want();this.t=0;
  this.ph=0;this.h1=new Float32Array(TAPS);this.h2=new Float32Array(TAPS);this.w1=this.w2=0;
  this.port.onmessage=e=>{const m=e.data;if('sens'in m)this.sens=m.sens;if('nr'in m)this.nr=m.nr;if('stop'in m)this.end=true};
  createRNNWasmModule({wasmBinary:p.wasm}).then(M=>{this.M=M;this.st=M._rnnoise_create(0);this.p=M._malloc(N*4);this.port.postMessage({ready:1})}).catch(e=>this.port.postMessage({bad:String(e)}))}
 want(){return 10**(Math.max(-15,Math.min(50,TARGET-this.ref))/20)}
 // how loud this person normally is. Quick to learn at first, then slow. If it turns out to be well off (another program turned the
 // microphone down, say), a second or two of talking puts it right; a shout on its own doesn't
 learn(db){if(!this.seen){this.ref=this.near=db;this.seen=1;return}
  this.near+=db>this.near?.5:db<this.near-20?-1:-.5/2.6;const off=this.near-this.ref;const k=this.seen<120?.5:this.seen<400?.06:.006;this.ref+=db>this.ref?k:-k/2.6;this.seen++;
  this.low=off<-9?this.low+1:0;this.high=off>9?this.high+1:0;
  if(this.low>35&&!this.fix){this.fix=1;if(this.was<this.ref)this.was=this.ref}if(this.high>(this.near<this.was+3?12:350))this.fix=1;
  if(this.fix){this.ref+=(this.near-this.ref)*.09;if(Math.abs(this.near-this.ref)<1.5)this.fix=0}
  this.ref=Math.max(-84,Math.min(-10,this.ref))}
 frame(x){let s=0,pk=0;const y=new Float32Array(N);let v=1;for(let k=0;k<N;k++){y[k]=x[k];const a=Math.abs(x[k]);if(a>pk)pk=a}if(pk>this.pk)this.pk=pk;
  // whispers of a microphone are turned up before the voice spotter hears them
  if(this.M){const H=this.M.HEAPF32,b=this.p>>2;for(let k=0;k<N;k++)H[b+k]=x[k]*32768;v=this.M._rnnoise_process_frame(this.st,this.p,this.p);if(this.nr){const h=this.M.HEAPF32;for(let k=0;k<N;k++)y[k]=h[b+k]/32768*.86+x[k]*.14}}/* a little of the real thing is left in: soft h, f and s sounds go missing otherwise */
  for(let k=0;k<N;k++)s+=y[k]*y[k];const db=10*Math.log10(s/N+1e-12),need=.86-.55*this.sens,quiet=db<-96+(1-this.sens)*14;
  // a voice has to last a moment before it counts, so a click never does; and it lingers, so the ends of words aren't cut off
  this.run=v>need&&!quiet?this.run+1:v<need*.5||quiet?0:this.run;if(this.run>=Math.round(4.4-2.6*this.sens))this.hold=45;else if(this.hold>0)this.hold--;const say=this.nr?this.hold>0:db>this.ref-24;
  if(say&&v>need&&this.run>2)this.learn(db);
  const g0=this.gain,g1=this.gain+=(this.want()-this.gain)*(this.seen<120?.2:.06),a0=this.gate,to=say?1:.0,a1=this.gate+=(to-this.gate)*(to>this.gate?.6:.10);
  for(let k=0;k<N;k++)y[k]*=g0+(g1-g0)*k/N;this.q.push(y);const z=this.q.shift();
  for(let k=0;k<N;k++){let u=z[k]*(a0+(a1-a0)*k/N);const m=Math.abs(u);if(m>.6)u=Math.sign(u)*(.6+.38*Math.tanh((m-.6)/.38));z[k]=u}
  if(!(++this.t%2)){this.port.postMessage({say:say?1:0,l:say?db+20*Math.log10(g1):-99,v,ref:this.ref,seen:this.seen,pk:this.pk});if(!(this.t%100))this.pk=0}return z}
 one(x){this.in[this.i]=x;const y=this.cur[this.i];if(++this.i===N){this.i=0;this.cur=this.frame(this.in)}return y}
 process(i,o){if(this.end)return false;const a=i[0][0],b=o[0][0];if(!b)return true;
  if(UP===1){for(let k=0;k<b.length;k++)b[k]=this.one(a?a[k]:0);return true}
  for(let k=0;k<b.length;k++){this.h1[this.w1]=a?a[k]:0;this.w1=(this.w1+1)%TAPS;let u=0;if(++this.ph===UP){this.ph=0;let s=0;for(let j=0,w=this.w1;j<TAPS;j++){s+=FIR[j]*this.h1[w];if(++w===TAPS)w=0}u=this.one(s)*UP}
   this.h2[this.w2]=u;this.w2=(this.w2+1)%TAPS;let s=0;for(let j=0,w=this.w2;j<TAPS;j++){const q=this.h2[w];if(q)s+=FIR[j]*q;if(++w===TAPS)w=0}b[k]=s}return true}}
registerProcessor('clean',Clean);
