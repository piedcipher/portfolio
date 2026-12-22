// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves to `{module, instance}` (the compiled
  //   `WebAssembly.Module` and instantiated `WebAssembly.Instance`) when the
  //   module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves to `{module, instance}`
  //   (the compiled `WebAssembly.Module` and instantiated
  //   `WebAssembly.Instance`) when the module is instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.width,
      AE: (x0,x1) => { x0.textContent = x1 },
      AF: x0 => x0.touches,
      AG: x0 => x0.next(),
      AH: (x0,x1) => x0.removeProperty(x1),
      AI: x0 => new WeakRef(x0),
      AJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      AK: x0 => x0.id,
      AL: x0 => x0.status,
      AM: (x0,x1,x2,x3,x4) => x0.framebufferRenderbuffer(x1,x2,x3,x4),
      AN: (x0,x1,x2,x3,x4) => x0.stencilFuncSeparate(x1,x2,x3,x4),
      AO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.screen,
      BE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BF: x0 => x0.pressure,
      BG: x0 => x0.current(),
      BH: (x0,x1) => x0.add(x1),
      BI: x0 => x0.deref(),
      BJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BK: (x0,x1) => { x0.srcdoc = x1 },
      BL: x0 => x0.ok,
      BM: (x0,x1,x2,x3,x4,x5) => x0.framebufferTextureLayer(x1,x2,x3,x4,x5),
      BN: (x0,x1,x2,x3,x4) => x0.stencilOpSeparate(x1,x2,x3,x4),
      BO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      CE: x0 => x0.matches,
      CF: x0 => x0.tiltY,
      CG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      CH: x0 => x0.data,
      CI: () => globalThis.WeakRef,
      CJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CK: (x0,x1) => { x0.pointerEvents = x1 },
      CL: (x0,x1) => x0.deleteTexture(x1),
      CM: (x0,x1) => { x0.height = x1 },
      CN: (x0,x1,x2) => x0.stencilMaskSeparate(x1,x2),
      CO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: x0 => x0.tabIndex,
      DE: (x0,x1) => x0.matchMedia(x1),
      DF: x0 => x0.tiltX,
      DG: x0 => x0.v8BreakIterator,
      DH: (x0,x1) => x0.removeAttribute(x1),
      DI: (x0,x1) => x0.getRandomValues(x1),
      DJ: x0 => x0.send(),
      DK: (x0,x1) => { x0.display = x1 },
      DL: (x0,x1) => x0.deleteRenderbuffer(x1),
      DM: x0 => x0.height,
      DN: (x0,x1,x2,x3,x4) => x0.scissor(x1,x2,x3,x4),
      DO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: (x0,x1) => x0.contains(x1),
      EE: x0 => x0.matches,
      EF: x0 => x0.pointerType,
      EG: () => globalThis.Intl,
      EH: (x0,x1) => { x0.tabIndex = x1 },
      EI: () => globalThis.crypto,
      EJ: x0 => x0.status,
      EK: x0 => new Blob(x0),
      EL: (x0,x1) => x0.deleteFramebuffer(x1),
      EM: (x0,x1) => { x0.width = x1 },
      EN: (x0,x1,x2) => x0.blendEquationSeparate(x1,x2),
      EO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      F: o => String(o),
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: x0 => x0.activeElement,
      FE: f => f.dartFunction,
      FF: x0 => x0.pointerId,
      FG: (x0,x1) => x0.segment(x1),
      FH: (x0,x1) => { x0.value = x1 },
      FI: l => new DataView(new ArrayBuffer(l)),
      FJ: x0 => x0.response,
      FK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10) => x0.compressedTexSubImage3D(x1,x2,x3,x4,x5,x6,x7,x8,x9,x10),
      FL: x0 => x0.maxTouchPoints,
      FM: x0 => x0.width,
      FN: (x0,x1,x2,x3,x4) => x0.blendFuncSeparate(x1,x2,x3,x4),
      FO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      G: () => new Error().stack,
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.parentNode,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.getCoalescedEvents(),
      GG: x0 => x0.index,
      GH: (x0,x1) => { x0.value = x1 },
      GI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      GJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      GK: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => x0.compressedTexSubImage2D(x1,x2,x3,x4,x5,x6,x7,x8),
      GL: x0 => x0.userAgent,
      GM: (x0,x1,x2) => x0.fenceSync(x1,x2),
      GN: (x0,x1) => x0.depthFunc(x1),
      GO: (x0,x1) => { x0.preload = x1 },
      H: s => JSON.stringify(s),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.tagName,
      HE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HF: s => s.trimLeft(),
      HG: x0 => x0.next(),
      HH: x0 => x0.value,
      HI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      HJ: (x0,x1) => { x0.responseType = x1 },
      HK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11) => x0.texSubImage3D(x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11),
      HL: x0 => x0.platform,
      HM: x0 => x0.flush(),
      HN: (x0,x1,x2,x3,x4,x5) => x0.drawElementsInstanced(x1,x2,x3,x4,x5),
      HO: x0 => x0.src,
      I: Function.prototype.call.bind(Number.prototype.toString),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.target,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      IF: s => s.toUpperCase(),
      IG: x0 => x0.value,
      IH: x0 => x0.selectionDirection,
      II: x0 => x0.naturalHeight,
      IJ: () => new XMLHttpRequest(),
      IK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.texSubImage2D(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      IL: x0 => x0.navigator,
      IM: (x0,x1,x2,x3) => x0.clientWaitSync(x1,x2,x3),
      IN: (x0,x1,x2,x3,x4) => x0.drawElements(x1,x2,x3,x4),
      IO: (x0,x1) => x0.setSinkId(x1),
      J: Function.prototype.call.bind(String.prototype.indexOf),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.clientY,
      JE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      JF: (x0,x1) => x0.test(x1),
      JG: x0 => x0.done,
      JH: x0 => x0.selectionStart,
      JI: x0 => x0.naturalWidth,
      JJ: (x0,x1) => x0.append(x1),
      JK: (x0,x1) => x0.activeTexture(x1),
      JL: (x0,x1) => { x0.href = x1 },
      JM: (x0,x1) => x0.deleteSync(x1),
      JN: (x0,x1) => x0.deleteBuffer(x1),
      JO: x0 => x0.extraAssets,
      K: (s, p, i) => s.lastIndexOf(p, i),
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientX,
      KE: (o, i) => o[i],
      KF: x0 => x0.pop(),
      KG: (o, m, a) => o[m].apply(o, a),
      KH: x0 => x0.selectionEnd,
      KI: (x0,x1) => x0.createElement(x1),
      KJ: (x0,x1,x2) => x0.insertRule(x1,x2),
      KK: (x0,x1,x2) => x0.bindTexture(x1,x2),
      KL: x0 => x0.location,
      KM: (x0,x1) => x0.deleteVertexArray(x1),
      KN: (x0,x1,x2) => x0.depthRange(x1,x2),
      KO: x0 => x0.fontManifest,
      L: o => o,
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      LE: o => o.length,
      LF: x0 => x0.flags,
      LG: x0 => x0.iterator,
      LH: x0 => x0.value,
      LI: (x0,x1) => { x0.pointerEvents = x1 },
      LJ: (x0,x1) => x0.add(x1),
      LK: (x0,x1) => x0.getParameter(x1),
      LL: (x0,x1,x2) => x0.insertBefore(x1,x2),
      LM: (x0,x1) => x0.readBuffer(x1),
      LN: x0 => x0.hostElement,
      LO: x0 => x0.assetManifest,
      M: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ME: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      MF: (a, s) => a.join(s),
      MG: () => globalThis.Symbol,
      MH: x0 => x0.selectionDirection,
      MI: (x0,x1) => { x0.height = x1 },
      MJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MK: x0 => x0.createTexture(),
      ML: x0 => x0.id,
      MM: (x0,x1,x2,x3,x4) => x0.drawArraysInstanced(x1,x2,x3,x4),
      MN: x0 => x0.location,
      MO: x0 => x0.buildConfig,
      N: x0 => x0.index,
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1) => x0.closest(x1),
      NE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      NF: (x0,x1) => x0.error(x1),
      NG: (x0,x1) => new Intl.Segmenter(x0,x1),
      NH: x0 => x0.selectionStart,
      NI: (x0,x1) => { x0.width = x1 },
      NJ: x0 => x0.preventDefault(),
      NK: (x0,x1,x2,x3,x4,x5,x6) => x0.texStorage3D(x1,x2,x3,x4,x5,x6),
      NL: x0 => x0.offsetHeight,
      NM: (x0,x1,x2,x3) => x0.drawArrays(x1,x2,x3),
      NN: (x0,x1) => x0.getModifierState(x1),
      NO: x0 => x0.getReader(),
      O: o => o === undefined,
      OB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      OE: () => globalThis.window.FinalizationRegistry,
      OF: () => globalThis.console,
      OG: x0 => x0.Segmenter,
      OH: x0 => x0.selectionEnd,
      OI: x0 => x0.style,
      OJ: x0 => x0.createRange(),
      OK: (x0,x1,x2,x3,x4,x5) => x0.texStorage2D(x1,x2,x3,x4,x5),
      OL: x0 => x0.offsetWidth,
      OM: (x0,x1,x2) => x0.getAttribLocation(x1,x2),
      ON: x0 => x0.metaKey,
      OO: x0 => x0.value,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (handle) => clearTimeout(handle),
      PE: x0 => new window.FinalizationRegistry(x0),
      PF: s => s.trimRight(),
      PG: x0 => x0.buffer,
      PH: (x0,x1) => { x0.name = x1 },
      PI: () => globalThis.document,
      PJ: (x0,x1) => x0.selectNode(x1),
      PK: (x0,x1,x2,x3) => x0.texParameteri(x1,x2,x3),
      PL: x0 => x0.stopPropagation(),
      PM: (x0,x1) => x0.enableVertexAttribArray(x1),
      PN: x0 => x0.altKey,
      PO: x0 => x0.done,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: x0 => x0.maxTouchPoints,
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QF: x0 => x0.blur(),
      QG: x0 => x0.wasmMemory,
      QH: (x0,x1) => { x0.placeholder = x1 },
      QI: (x0,x1) => { x0.src = x1 },
      QJ: x0 => x0.getSelection(),
      QK: x0 => x0.createRenderbuffer(),
      QL: x0 => x0.disabled,
      QM: (x0,x1,x2,x3,x4,x5,x6) => x0.vertexAttribPointer(x1,x2,x3,x4,x5,x6),
      QN: x0 => x0.ctrlKey,
      QO: x0 => x0.read(),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.platform,
      RE: (x0,x1) => x0.unregister(x1),
      RF: (x0,x1) => x0.setPointerCapture(x1),
      RG: () => globalThis.window._flutter_skwasmInstance,
      RH: (x0,x1) => { x0.autocomplete = x1 },
      RI: x0 => x0.firstElementChild,
      RJ: x0 => x0.removeAllRanges(),
      RK: (x0,x1,x2) => x0.bindRenderbuffer(x1,x2),
      RL: (x0,x1) => { x0.min = x1 },
      RM: x0 => x0.createVertexArray(),
      RN: x0 => x0.isComposing,
      RO: x0 => x0.body,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      SE: x0 => x0.preventDefault(),
      SF: x0 => x0.button,
      SG: () => new TextDecoder(),
      SH: (x0,x1) => { x0.type = x1 },
      SI: x0 => x0.src,
      SJ: (x0,x1) => x0.addRange(x1),
      SK: (x0,x1,x2,x3,x4,x5) => x0.renderbufferStorageMultisample(x1,x2,x3,x4,x5),
      SL: (x0,x1) => { x0.max = x1 },
      SM: (x0,x1,x2,x3,x4,x5) => x0.vertexAttribIPointer(x1,x2,x3,x4,x5),
      SN: x0 => x0.code,
      SO: (x0,x1) => new OffscreenCanvas(x0,x1),
      T: (string, times) => string.repeat(times),
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: Date.now,
      TE: x0 => x0.parent,
      TF: (x0,x1) => x0.prepend(x1),
      TG: (map, o, v) => map.set(o, v),
      TH: (x0,x1) => { x0.name = x1 },
      TI: x0 => x0.close(),
      TJ: () => globalThis.window,
      TK: (x0,x1) => x0.getExtension(x1),
      TL: (x0,x1) => { x0.disabled = x1 },
      TM: (x0,x1,x2) => x0.vertexAttribDivisor(x1,x2),
      TN: x0 => x0.repeat,
      TO: x0 => x0.assetBase,
      U: o => o instanceof RegExp,
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: (x0,x1) => x0.contains(x1),
      UE: x0 => x0.timeStamp,
      UF: x0 => x0.parentElement,
      UG: (map, o) => map.get(o),
      UH: (x0,x1) => { x0.placeholder = x1 },
      UI: (o, p, v) => o[p] = v,
      UJ: (x0,x1) => { x0.innerText = x1 },
      UK: (x0,x1,x2) => x0.pixelStorei(x1,x2),
      UL: (x0,x1) => { x0.scrollLeft = x1 },
      UM: (x0,x1,x2,x3) => x0.texParameterf(x1,x2,x3),
      UN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UO: x0 => x0.loader,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (decoder, codeUnits) => decoder.decode(codeUnits),
      VE: (x0,x1) => x0.hasAttribute(x1),
      VF: x0 => x0.innerHeight,
      VG: () => new WeakMap(),
      VH: (x0,x1) => { x0.scrollTop = x1 },
      VI: x0 => x0.height,
      VJ: x0 => x0.offsetY,
      VK: (x0,x1,x2) => x0.clipControlEXT(x1,x2),
      VL: (x0,x1) => { x0.spellcheck = x1 },
      VM: (x0,x1,x2,x3,x4,x5) => x0.bindBufferRange(x1,x2,x3,x4,x5),
      VN: (x0,x1) => x0.removeAttribute(x1),
      VO: () => globalThis._flutter,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: () => new TextDecoder("utf-8", {fatal: true}),
      WE: x0 => x0.type,
      WF: x0 => x0.innerWidth,
      WG: (d, digits) => d.toFixed(digits),
      WH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      WI: x0 => x0.width,
      WJ: x0 => x0.offsetX,
      WK: (x0,x1) => new OffscreenCanvas(x0,x1),
      WL: (x0,x1) => { x0.disabled = x1 },
      WM: (x0,x1,x2,x3,x4,x5) => x0.uniformMatrix4fv(x1,x2,x3,x4,x5),
      WN: x0 => x0.load(),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: false}),
      XE: (x0,x1) => x0.getModifierState(x1),
      XF: x0 => x0.height,
      XG: x0 => x0.maxHeight,
      XH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      XI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      XJ: x0 => x0.button,
      XK: (x0,x1,x2,x3,x4,x5) => ({alpha: x0,depth: x1,stencil: x2,antialias: x3,preserveDrawingBuffer: x4,powerPreference: x5}),
      XL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      XM: (x0,x1,x2,x3,x4,x5) => x0.uniformMatrix2fv(x1,x2,x3,x4,x5),
      XN: (x0,x1) => { x0.loop = x1 },
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: (a, i, v) => a[i] = v,
      YE: x0 => x0.buttons,
      YF: x0 => x0.width,
      YG: x0 => x0.maxWidth,
      YH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      YI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      YJ: x0 => x0.classList,
      YK: (x0,x1,x2) => x0.getContext(x1,x2),
      YL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      YM: (x0,x1,x2,x3,x4,x5) => x0.uniformMatrix3fv(x1,x2,x3,x4,x5),
      YN: (x0,x1) => { x0.volume = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: x0 => x0.ctrlKey,
      ZF: x0 => x0.clientHeight,
      ZG: x0 => x0.minHeight,
      ZH: x0 => x0.keyCode,
      ZI: (x0,x1) => x0.createImageBitmap(x1),
      ZJ: x0 => x0.sheet,
      ZK: x0 => x0.isContextLost(),
      ZL: (x0,x1) => x0.getContext(x1),
      ZM: (x0,x1,x2,x3,x4) => x0.uniform1fv(x1,x2,x3,x4),
      ZN: (x0,x1) => { x0.muted = x1 },
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (s) => +s,
      aE: x0 => x0.getBoundingClientRect(),
      aF: x0 => x0.clientWidth,
      aG: x0 => x0.minWidth,
      aH: (x0,x1) => x0.scrollIntoView(x1),
      aI: x0 => new Blob(x0),
      aJ: x0 => x0.head,
      aK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      aL: (x0,x1) => { x0.height = x1 },
      aM: (x0,x1,x2,x3,x4) => x0.uniform2fv(x1,x2,x3,x4),
      aN: (x0,x1) => { x0.src = x1 },
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      bE: x0 => x0.y,
      bF: x0 => x0.isConnected,
      bG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bH: x0 => x0.multiViewEnabled,
      bI: x0 => x0.close(),
      bJ: (a, l) => a.length = l,
      bK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bL: (x0,x1) => { x0.width = x1 },
      bM: (x0,x1,x2,x3,x4) => x0.uniform3fv(x1,x2,x3,x4),
      bN: x0 => x0.message,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: s => s.trim(),
      cE: x0 => x0.x,
      cF: x0 => x0.head,
      cG: (handle) => clearInterval(handle),
      cH: (x0,x1) => x0.replaceWith(x1),
      cI: x0 => x0.naturalHeight,
      cJ: x0 => x0.input,
      cK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cL: (x0,x1) => x0.transferFromImageBitmap(x1),
      cM: (x0,x1,x2,x3,x4) => x0.uniform4fv(x1,x2,x3,x4),
      cN: x0 => x0.code,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: x0 => x0.classList,
      dE: x0 => x0.top,
      dF: (x0,x1) => { x0.content = x1 },
      dG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      dH: (x0,x1) => { x0.className = x1 },
      dI: x0 => x0.naturalWidth,
      dJ: (o, p) => p in o,
      dK: x0 => x0.loseContext(),
      dL: x0 => x0.rasterEndMilliseconds,
      dM: (x0,x1) => x0.useProgram(x1),
      dN: x0 => x0.error,
      e: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: x0 => x0.relatedTarget,
      eE: x0 => x0.left,
      eF: (x0,x1) => { x0.name = x1 },
      eG: () => Date.now(),
      eH: (x0,x1) => { x0.action = x1 },
      eI: (x0,x1) => { x0.src = x1 },
      eJ: x0 => x0.groups,
      eK: x0 => x0.arrayBuffer(),
      eL: x0 => x0.rasterStartMilliseconds,
      eM: (x0,x1,x2) => x0.uniform1f(x1,x2),
      eN: (x0,x1) => x0.start(x1),
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: x0 => x0.hasFocus(),
      fE: x0 => x0.scrollTop,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: x0 => x0.debugSkipFontRetryDelay,
      fH: (x0,x1) => { x0.method = x1 },
      fI: x0 => x0.displayHeight,
      fJ: () => globalThis.window.navigator.userAgent,
      fK: (x0,x1,x2,x3) => x0.bufferSubData(x1,x2,x3),
      fL: x0 => x0.imageBitmaps,
      fM: (x0,x1,x2,x3) => x0.bindBufferBase(x1,x2,x3),
      fN: (x0,x1) => x0.end(x1),
      g: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.shiftKey,
      gE: x0 => x0.offsetTop,
      gF: x0 => x0.firstChild,
      gG: x0 => x0.status,
      gH: (x0,x1) => { x0.noValidate = x1 },
      gI: x0 => x0.displayWidth,
      gJ: (x0,x1,x2) => x0.setAttribute(x1,x2),
      gK: (x0,x1) => x0.bindVertexArray(x1),
      gL: x0 => x0.canvasKitMaximumSurfaces,
      gM: (x0,x1,x2) => x0.getProgramParameter(x1,x2),
      gN: x0 => x0.length,
      h: x0 => new Promise(x0),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: (a, i) => a[i],
      hD: x0 => x0.body,
      hE: x0 => x0.scrollLeft,
      hF: x0 => x0.viewConstraints,
      hG: (x0,x1,x2) => x0.set(x1,x2),
      hH: x0 => x0.click(),
      hI: x0 => x0.duration,
      hJ: (x0,x1) => { x0.height = x1 },
      hK: (x0,x1,x2) => x0.bindBuffer(x1,x2),
      hL: x0 => x0.nextSibling,
      hM: (x0,x1) => x0.getProgramInfoLog(x1),
      hN: x0 => x0.buffered,
      i: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: a => a.length,
      iD: x0 => x0.visibilityState,
      iE: x0 => x0.offsetLeft,
      iF: x0 => x0.hostElement,
      iG: x0 => x0.arrayBuffer(),
      iH: (x0,x1) => x0.getElementsByClassName(x1),
      iI: (x0,x1) => x0.decode(x1),
      iJ: (x0,x1) => { x0.width = x1 },
      iK: x0 => x0.createBuffer(),
      iL: (x0,x1) => x0.debug(x1),
      iM: (x0,x1) => x0.deleteProgram(x1),
      iN: x0 => x0.videoWidth,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: o => o instanceof Array,
      jD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      jE: x0 => x0.offsetParent,
      jF: x0 => ({runApp: x0}),
      jG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      jH: (x0,x1) => x0.dispatchEvent(x1),
      jI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      jJ: (x0,x1) => { x0.border = x1 },
      jK: (x0,x1,x2,x3) => x0.bufferData(x1,x2,x3),
      jL: (x0,x1) => x0.getContext(x1),
      jM: (x0,x1,x2) => x0.getUniformLocation(x1,x2),
      jN: x0 => x0.videoHeight,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: x0 => x0.userAgent,
      kD: x0 => x0.disconnect(),
      kE: x0 => x0.offsetY,
      kF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kG: (x0,x1) => x0.fetch(x1),
      kH: (x0,x1) => x0.createEvent(x1),
      kI: x0 => x0.image,
      kJ: x0 => x0.style,
      kK: x0 => x0.createProgram(),
      kL: (x0,x1) => x0.transferFromImageBitmap(x1),
      kM: (x0,x1,x2) => x0.getUniformBlockIndex(x1,x2),
      kN: x0 => x0.duration,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.navigator,
      lD: x0 => new Intl.Locale(x0),
      lE: x0 => x0.offsetX,
      lF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      lG: x0 => x0.fontFallbackBaseUrl,
      lH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      lI: x0 => x0.close(),
      lJ: (x0,x1) => { x0.src = x1 },
      lK: (x0,x1,x2) => x0.attachShader(x1,x2),
      lL: (x0,x1) => { x0.height = x1 },
      lM: (x0,x1,x2,x3) => x0.uniformBlockBinding(x1,x2,x3),
      lN: (x0,x1) => { x0.playsInline = x1 },
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: Function.prototype.call.bind(String.prototype.toLowerCase),
      mD: x0 => x0.region,
      mE: (o, p, r) => o.replace(p, () => r),
      mF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      mG: x0 => x0.language,
      mH: x0 => x0.readText(),
      mI: x0 => new window.ImageDecoder(x0),
      mJ: (x0,x1) => x0.createElement(x1),
      mK: (x0,x1,x2,x3) => x0.bindAttribLocation(x1,x2,x3),
      mL: x0 => x0.height,
      mM: (x0,x1,x2,x3) => x0.getActiveUniformBlockParameter(x1,x2,x3),
      mN: (x0,x1) => { x0.controls = x1 },
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Object.is,
      nD: x0 => x0.script,
      nE: (o, p, r) => o.replaceAll(p, () => r),
      nF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      nG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      nH: x0 => x0.clipboard,
      nI: (x0,x1,x2,x3) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3}),
      nJ: () => globalThis.document,
      nK: (x0,x1) => x0.linkProgram(x1),
      nL: x0 => x0.height,
      nM: (x0,x1,x2) => x0.uniform1i(x1,x2),
      nN: (x0,x1) => { x0.autoplay = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: x0 => x0.vendor,
      oD: x0 => x0.language,
      oE: x0 => x0.deltaMode,
      oF: () => typeof dartUseDateNowForTicks !== "undefined",
      oG: x0 => x0.history,
      oH: (x0,x1) => x0.writeText(x1),
      oI: x0 => x0.name,
      oJ: (x0,x1,x2) => x0.postMessage(x1,x2),
      oK: (x0,x1) => x0.createShader(x1),
      oL: (x0,x1) => { x0.width = x1 },
      oM: (x0,x1) => x0.enable(x1),
      oN: x0 => x0.currentTime,
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: (x0,x1) => x0.createTextNode(x1),
      pD: x0 => x0.languages,
      pE: x0 => x0.deltaY,
      pF: () => Date.now(),
      pG: x0 => x0.search,
      pH: x0 => x0.unlock(),
      pI: x0 => x0.repetitionCount,
      pJ: x0 => x0.contentWindow,
      pK: (x0,x1,x2) => x0.shaderSource(x1,x2),
      pL: x0 => x0.width,
      pM: (x0,x1) => x0.cullFace(x1),
      pN: (x0,x1) => { x0.playbackRate = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => { x0.id = x1 },
      qD: (x0,x1) => x0.observe(x1),
      qE: x0 => x0.deltaX,
      qF: () => 1000 * performance.now(),
      qG: x0 => x0.location,
      qH: (x0,x1) => x0.lock(x1),
      qI: x0 => x0.frameCount,
      qJ: (x0,x1) => { x0.allow = x1 },
      qK: (x0,x1) => x0.compileShader(x1),
      qL: x0 => x0.width,
      qM: (x0,x1) => x0.depthMask(x1),
      qN: x0 => x0.pause(),
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.nonce = x1 },
      rD: x0 => new ResizeObserver(x0),
      rE: x0 => x0.wheelDeltaY,
      rF: (x0,x1) => x0.requestAnimationFrame(x1),
      rG: x0 => x0.pathname,
      rH: x0 => x0.orientation,
      rI: x0 => x0.selectedTrack,
      rJ: (x0,x1) => { x0.id = x1 },
      rK: (x0,x1) => x0.deleteShader(x1),
      rL: x0 => x0.transferToImageBitmap(),
      rM: (x0,x1) => x0.frontFace(x1),
      rN: x0 => x0.play(),
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: x0 => x0.nonce,
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.wheelDeltaX,
      sF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      sH: (x0,x1) => x0.querySelector(x1),
      sI: x0 => x0.completed,
      sJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      sK: (x0,x1,x2) => x0.getShaderParameter(x1,x2),
      sL: (x0,x1) => x0.getContext(x1),
      sM: (x0,x1,x2,x3,x4) => x0.clearColor(x1,x2,x3,x4),
      sN: x0 => x0.message,
      t: (x0,x1) => ({addView: x0,removeView: x1}),
      tB: o => o instanceof Uint16Array,
      tC: () => globalThis.window.flutterConfiguration,
      tD: (x0,x1) => x0.getPropertyValue(x1),
      tE: x0 => x0.bottom,
      tF: x0 => x0.now(),
      tG: o => Object.keys(o),
      tH: (x0,x1) => { x0.title = x1 },
      tI: x0 => x0.ready,
      tJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      tK: (x0,x1) => x0.getShaderInfoLog(x1),
      tL: (x0,x1,x2) => x0.bindFramebuffer(x1,x2),
      tM: (x0,x1,x2,x3) => x0.clearBufferfv(x1,x2,x3),
      tN: x0 => x0.name,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: (x0,x1) => x0.attachShadow(x1),
      uD: x0 => globalThis.parseFloat(x0),
      uE: x0 => x0.right,
      uF: x0 => x0.performance,
      uG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      uH: (x0,x1) => x0.vibrate(x1),
      uI: x0 => x0.tracks,
      uJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uK: (x0,x1) => x0.getShaderSource(x1),
      uL: (x0,x1) => x0.disable(x1),
      uM: (x0,x1) => x0.clearDepth(x1),
      uN: (x0,x1) => { x0.currentTime = x1 },
      v: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vB: o => o instanceof Int16Array,
      vC: (x0,x1) => x0.createElement(x1),
      vD: (x0,x1) => x0.getComputedStyle(x1),
      vE: x0 => x0.clientY,
      vF: (x0,x1) => x0.decode(x1),
      vG: x0 => x0.state,
      vH: x0 => x0.content,
      vI: () => globalThis.window.ImageDecoder,
      vJ: (o, t) => typeof o === t,
      vK: x0 => x0.preventDefault(),
      vL: (x0,x1,x2,x3,x4) => x0.colorMask(x1,x2,x3,x4),
      vM: (x0,x1) => x0.stencilMask(x1),
      vN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: x0 => x0.scale,
      wD: x0 => x0.documentElement,
      wE: x0 => x0.clientX,
      wF: (x0,x1,x2) => x0.slice(x1,x2),
      wG: x0 => x0.hash,
      wH: x0 => x0.document,
      wI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      wJ: x0 => x0.data,
      wK: x0 => x0.visibilityState,
      wL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10) => x0.blitFramebuffer(x1,x2,x3,x4,x5,x6,x7,x8,x9,x10),
      wM: (x0,x1) => x0.clearStencil(x1),
      wN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.visualViewport,
      xD: (x0,x1) => x0.get(x1),
      xE: x0 => x0.changedTouches,
      xF: x0 => new Uint8Array(x0),
      xG: x0 => x0.state,
      xH: (a, i) => a.splice(i, 1)[0],
      xI: (a, s, e) => a.slice(s, e),
      xJ: (o, a) => o === a,
      xK: (x0,x1,x2) => x0.fetch(x1,x2),
      xL: x0 => x0.createFramebuffer(),
      xM: (x0,x1) => x0.clear(x1),
      xN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.devicePixelRatio,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.key,
      yF: (x0,x1) => x0.adoptText(x1),
      yG: (x0,x1) => x0.go(x1),
      yH: (a, i) => a.splice(i, 1),
      yI: x0 => x0.decode(),
      yJ: x0 => x0.source,
      yK: x0 => ({cache: x0}),
      yL: (x0,x1) => x0.checkFramebufferStatus(x1),
      yM: (x0,x1,x2,x3,x4) => x0.viewport(x1,x2,x3,x4),
      yN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.height,
      zD: (o, p) => p in o,
      zE: x0 => x0.identifier,
      zF: x0 => x0.first(),
      zG: (x0,x1) => x0.querySelectorAll(x1),
      zH: a => a.pop(),
      zI: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      zJ: () => globalThis.window,
      zK: x0 => x0.arrayBuffer(),
      zL: (x0,x1,x2,x3,x4,x5) => x0.framebufferTexture2D(x1,x2,x3,x4,x5),
      zM: (x0,x1) => x0.drawBuffers(x1),
      zN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
