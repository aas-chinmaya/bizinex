(() => {
  "use strict";
  let e,
    t,
    a,
    s,
    r,
    i = {
      googleAnalytics: "googleAnalytics",
      precache: "precache-v2",
      prefix: "serwist",
      runtime: "runtime",
      suffix: "u" > typeof registration ? registration.scope : "",
    },
    n = (e) =>
      [i.prefix, e, i.suffix].filter((e) => e && e.length > 0).join("-"),
    c = (e) => e || n(i.precache),
    o = (e) => e || n(i.runtime);
  var l = class extends Error {
    details;
    constructor(e, t) {
      (super(
        ((e, ...t) => {
          let a = e;
          return (t.length > 0 && (a += ` :: ${JSON.stringify(t)}`), a);
        })(e, t),
      ),
        (this.name = e),
        (this.details = t));
    }
  };
  function h(e) {
    return new Promise((t) => setTimeout(t, e));
  }
  let u = new Set();
  function d(e, t) {
    let a = new URL(e);
    for (let e of t) a.searchParams.delete(e);
    return a.href;
  }
  async function f(e, t, a, s) {
    let r = d(t.url, a);
    if (t.url === r) return e.match(t, s);
    let i = { ...s, ignoreSearch: !0 };
    for (let n of await e.keys(t, i))
      if (r === d(n.url, a)) return e.match(n, s);
  }
  var p = class {
    promise;
    resolve;
    reject;
    constructor() {
      this.promise = new Promise((e, t) => {
        ((this.resolve = e), (this.reject = t));
      });
    }
  };
  let m = async () => {
      for (let e of u) await e();
    },
    g = "-precache-",
    w = async (e, t = g) => {
      let a = (await self.caches.keys()).filter(
        (a) => a.includes(t) && a.includes(self.registration.scope) && a !== e,
      );
      return (await Promise.all(a.map((e) => self.caches.delete(e))), a);
    },
    y = (e, t) => {
      let a = t();
      return (e.waitUntil(a), a);
    },
    _ = (e, t) => t.some((t) => e instanceof t),
    b = new WeakMap(),
    v = new WeakMap(),
    R = new WeakMap(),
    q = {
      get(e, t, a) {
        if (e instanceof IDBTransaction) {
          if ("done" === t) return b.get(e);
          if ("store" === t)
            return a.objectStoreNames[1]
              ? void 0
              : a.objectStore(a.objectStoreNames[0]);
        }
        return E(e[t]);
      },
      set: (e, t, a) => ((e[t] = a), !0),
      has: (e, t) =>
        (e instanceof IDBTransaction && ("done" === t || "store" === t)) ||
        t in e,
    };
  function E(e) {
    if (e instanceof IDBRequest) {
      let t;
      return (
        (t = new Promise((t, a) => {
          let s = () => {
              (e.removeEventListener("success", r),
                e.removeEventListener("error", i));
            },
            r = () => {
              (t(E(e.result)), s());
            },
            i = () => {
              (a(e.error), s());
            };
          (e.addEventListener("success", r), e.addEventListener("error", i));
        })),
        R.set(t, e),
        t
      );
    }
    if (v.has(e)) return v.get(e);
    let t = (function (e) {
      if ("function" == typeof e)
        return (
          r ||
          (r = [
            IDBCursor.prototype.advance,
            IDBCursor.prototype.continue,
            IDBCursor.prototype.continuePrimaryKey,
          ])
        ).includes(e)
          ? function (...t) {
              return (e.apply(x(this), t), E(this.request));
            }
          : function (...t) {
              return E(e.apply(x(this), t));
            };
      return (e instanceof IDBTransaction &&
        (function (e) {
          if (b.has(e)) return;
          let t = new Promise((t, a) => {
            let s = () => {
                (e.removeEventListener("complete", r),
                  e.removeEventListener("error", i),
                  e.removeEventListener("abort", i));
              },
              r = () => {
                (t(), s());
              },
              i = () => {
                (a(e.error || new DOMException("AbortError", "AbortError")),
                  s());
              };
            (e.addEventListener("complete", r),
              e.addEventListener("error", i),
              e.addEventListener("abort", i));
          });
          b.set(e, t);
        })(e),
      _(
        e,
        s ||
          (s = [
            IDBDatabase,
            IDBObjectStore,
            IDBIndex,
            IDBCursor,
            IDBTransaction,
          ]),
      ))
        ? new Proxy(e, q)
        : e;
    })(e);
    return (t !== e && (v.set(e, t), R.set(t, e)), t);
  }
  let x = (e) => R.get(e);
  function D(
    e,
    t,
    { blocked: a, upgrade: s, blocking: r, terminated: i } = {},
  ) {
    let n = indexedDB.open(e, t),
      c = E(n);
    return (
      s &&
        n.addEventListener("upgradeneeded", (e) => {
          s(E(n.result), e.oldVersion, e.newVersion, E(n.transaction), e);
        }),
      a &&
        n.addEventListener("blocked", (e) => a(e.oldVersion, e.newVersion, e)),
      c
        .then((e) => {
          (i && e.addEventListener("close", () => i()),
            r &&
              e.addEventListener("versionchange", (e) =>
                r(e.oldVersion, e.newVersion, e),
              ));
        })
        .catch(() => {}),
      c
    );
  }
  let S = ["get", "getKey", "getAll", "getAllKeys", "count"],
    C = ["put", "add", "delete", "clear"],
    P = new Map();
  function T(e, t) {
    if (!(e instanceof IDBDatabase && !(t in e) && "string" == typeof t))
      return;
    if (P.get(t)) return P.get(t);
    let a = t.replace(/FromIndex$/, ""),
      s = t !== a,
      r = C.includes(a);
    if (
      !(a in (s ? IDBIndex : IDBObjectStore).prototype) ||
      !(r || S.includes(a))
    )
      return;
    let i = async function (e, ...t) {
      let i = this.transaction(e, r ? "readwrite" : "readonly"),
        n = i.store;
      return (
        s && (n = n.index(t.shift())),
        (await Promise.all([n[a](...t), r && i.done]))[0]
      );
    };
    return (P.set(t, i), i);
  }
  q = {
    ...(e = q),
    get: (t, a, s) => T(t, a) || e.get(t, a, s),
    has: (t, a) => !!T(t, a) || e.has(t, a),
  };
  let k = ["continue", "continuePrimaryKey", "advance"],
    I = {},
    N = new WeakMap(),
    U = new WeakMap(),
    L = {
      get(e, t) {
        if (!k.includes(t)) return e[t];
        let a = I[t];
        return (
          a ||
            (a = I[t] =
              function (...e) {
                N.set(this, U.get(this)[t](...e));
              }),
          a
        );
      },
    };
  async function* A(...e) {
    let t = this;
    if ((t instanceof IDBCursor || (t = await t.openCursor(...e)), !t)) return;
    let a = new Proxy(t, L);
    for (U.set(a, t), R.set(a, x(t)); t;)
      (yield a, (t = await (N.get(a) || t.continue())), N.delete(a));
  }
  function M(e, t) {
    return (
      (t === Symbol.asyncIterator &&
        _(e, [IDBIndex, IDBObjectStore, IDBCursor])) ||
      ("iterate" === t && _(e, [IDBIndex, IDBObjectStore]))
    );
  }
  q = {
    ...(t = q),
    get: (e, a, s) => (M(e, a) ? A : t.get(e, a, s)),
    has: (e, a) => M(e, a) || t.has(e, a),
  };
  let O = async (e, t) => {
      let s = null;
      if ((e.url && (s = new URL(e.url).origin), s !== self.location.origin))
        throw new l("cross-origin-copy-response", { origin: s });
      let r = e.clone(),
        i = {
          headers: new Headers(r.headers),
          status: r.status,
          statusText: r.statusText,
        },
        n = t ? t(i) : i,
        c = !(function () {
          if (void 0 === a) {
            let e = new Response("");
            if ("body" in e)
              try {
                (new Response(e.body), (a = !0));
              } catch {
                a = !1;
              }
            a = !1;
          }
          return a;
        })()
          ? await r.blob()
          : r.body;
      return new Response(c, n);
    },
    F = "requests",
    B = "queueName";
  var K = class {
      _db = null;
      async addEntry(e) {
        let t = (await this.getDb()).transaction(F, "readwrite", {
          durability: "relaxed",
        });
        (await t.store.add(e), await t.done);
      }
      async getFirstEntryId() {
        return (await (await this.getDb()).transaction(F).store.openCursor())
          ?.value.id;
      }
      async getAllEntriesByQueueName(e) {
        return (
          (await (
            await this.getDb()
          ).getAllFromIndex(F, B, IDBKeyRange.only(e))) || []
        );
      }
      async getEntryCountByQueueName(e) {
        return (await this.getDb()).countFromIndex(F, B, IDBKeyRange.only(e));
      }
      async deleteEntry(e) {
        await (await this.getDb()).delete(F, e);
      }
      async getFirstEntryByQueueName(e) {
        return await this.getEndEntryFromIndex(IDBKeyRange.only(e), "next");
      }
      async getLastEntryByQueueName(e) {
        return await this.getEndEntryFromIndex(IDBKeyRange.only(e), "prev");
      }
      async getEndEntryFromIndex(e, t) {
        return (
          await (
            await this.getDb()
          )
            .transaction(F)
            .store.index(B)
            .openCursor(e, t)
        )?.value;
      }
      async getDb() {
        return (
          this._db ||
            (this._db = await D("serwist-background-sync", 3, {
              upgrade: this._upgradeDb,
            })),
          this._db
        );
      }
      _upgradeDb(e, t) {
        (t > 0 &&
          t < 3 &&
          e.objectStoreNames.contains(F) &&
          e.deleteObjectStore(F),
          e
            .createObjectStore(F, { autoIncrement: !0, keyPath: "id" })
            .createIndex(B, B, { unique: !1 }));
      }
    },
    W = class {
      _queueName;
      _queueDb;
      constructor(e) {
        ((this._queueName = e), (this._queueDb = new K()));
      }
      async pushEntry(e) {
        (delete e.id,
          (e.queueName = this._queueName),
          await this._queueDb.addEntry(e));
      }
      async unshiftEntry(e) {
        let t = await this._queueDb.getFirstEntryId();
        (t ? (e.id = t - 1) : delete e.id,
          (e.queueName = this._queueName),
          await this._queueDb.addEntry(e));
      }
      async popEntry() {
        return this._removeEntry(
          await this._queueDb.getLastEntryByQueueName(this._queueName),
        );
      }
      async shiftEntry() {
        return this._removeEntry(
          await this._queueDb.getFirstEntryByQueueName(this._queueName),
        );
      }
      async getAll() {
        return await this._queueDb.getAllEntriesByQueueName(this._queueName);
      }
      async size() {
        return await this._queueDb.getEntryCountByQueueName(this._queueName);
      }
      async deleteEntry(e) {
        await this._queueDb.deleteEntry(e);
      }
      async _removeEntry(e) {
        return (e && (await this.deleteEntry(e.id)), e);
      }
    };
  let j = [
    "method",
    "referrer",
    "referrerPolicy",
    "mode",
    "credentials",
    "cache",
    "redirect",
    "integrity",
    "keepalive",
  ];
  var H = class e {
    _requestData;
    static async fromRequest(t) {
      let a = { url: t.url, headers: {} };
      for (let e of ("GET" !== t.method &&
        (a.body = await t.clone().arrayBuffer()),
      t.headers.forEach((e, t) => {
        a.headers[t] = e;
      }),
      j))
        void 0 !== t[e] && (a[e] = t[e]);
      return new e(a);
    }
    constructor(e) {
      ("navigate" === e.mode && (e.mode = "same-origin"),
        (this._requestData = e));
    }
    toObject() {
      let e = Object.assign({}, this._requestData);
      return (
        (e.headers = Object.assign({}, this._requestData.headers)),
        e.body && (e.body = e.body.slice(0)),
        e
      );
    }
    toRequest() {
      return new Request(this._requestData.url, this._requestData);
    }
    clone() {
      return new e(this.toObject());
    }
  };
  let $ = "serwist-background-sync",
    G = new Set(),
    Q = (e) => {
      let t = {
        request: new H(e.requestData).toRequest(),
        timestamp: e.timestamp,
      };
      return (e.metadata && (t.metadata = e.metadata), t);
    };
  var V = class {
      _name;
      _onSync;
      _maxRetentionTime;
      _queueStore;
      _forceSyncFallback;
      _syncInProgress = !1;
      _requestsAddedDuringSync = !1;
      constructor(
        e,
        { forceSyncFallback: t, onSync: a, maxRetentionTime: s } = {},
      ) {
        if (G.has(e)) throw new l("duplicate-queue-name", { name: e });
        (G.add(e),
          (this._name = e),
          (this._onSync = a || this.replayRequests),
          (this._maxRetentionTime = s || 10080),
          (this._forceSyncFallback = !!t),
          (this._queueStore = new W(this._name)),
          this._addSyncListener());
      }
      get name() {
        return this._name;
      }
      async pushRequest(e) {
        await this._addRequest(e, "push");
      }
      async unshiftRequest(e) {
        await this._addRequest(e, "unshift");
      }
      async popRequest() {
        return this._removeRequest("pop");
      }
      async shiftRequest() {
        return this._removeRequest("shift");
      }
      async getAll() {
        let e = await this._queueStore.getAll(),
          t = Date.now(),
          a = [];
        for (let s of e) {
          let e = 60 * this._maxRetentionTime * 1e3;
          t - s.timestamp > e
            ? await this._queueStore.deleteEntry(s.id)
            : a.push(Q(s));
        }
        return a;
      }
      async size() {
        return await this._queueStore.size();
      }
      async _addRequest(
        { request: e, metadata: t, timestamp: a = Date.now() },
        s,
      ) {
        let r = {
          requestData: (await H.fromRequest(e.clone())).toObject(),
          timestamp: a,
        };
        switch ((t && (r.metadata = t), s)) {
          case "push":
            await this._queueStore.pushEntry(r);
            break;
          case "unshift":
            await this._queueStore.unshiftEntry(r);
        }
        this._syncInProgress
          ? (this._requestsAddedDuringSync = !0)
          : await this.registerSync();
      }
      async _removeRequest(e) {
        let t,
          a = Date.now();
        switch (e) {
          case "pop":
            t = await this._queueStore.popEntry();
            break;
          case "shift":
            t = await this._queueStore.shiftEntry();
        }
        if (t) {
          let s = 60 * this._maxRetentionTime * 1e3;
          return a - t.timestamp > s ? this._removeRequest(e) : Q(t);
        }
      }
      async replayRequests() {
        let e;
        for (; (e = await this.shiftRequest());)
          try {
            await fetch(e.request.clone());
          } catch {
            throw (
              await this.unshiftRequest(e),
              new l("queue-replay-failed", { name: this._name })
            );
          }
      }
      async registerSync() {
        if ("sync" in self.registration && !this._forceSyncFallback)
          try {
            await self.registration.sync.register(`${$}:${this._name}`);
          } catch (e) {}
      }
      _addSyncListener() {
        "sync" in self.registration && !this._forceSyncFallback
          ? self.addEventListener("sync", (e) => {
              if (e.tag === `${$}:${this._name}`) {
                let t = async () => {
                  let t;
                  this._syncInProgress = !0;
                  try {
                    await this._onSync({ queue: this });
                  } catch (e) {
                    if (e instanceof Error) throw e;
                  } finally {
                    (this._requestsAddedDuringSync &&
                      !(t && !e.lastChance) &&
                      (await this.registerSync()),
                      (this._syncInProgress = !1),
                      (this._requestsAddedDuringSync = !1));
                  }
                };
                e.waitUntil(t());
              }
            })
          : this._onSync({ queue: this });
      }
      static get _queueNames() {
        return G;
      }
    },
    z = class {
      _queue;
      constructor(e, t) {
        this._queue = new V(e, t);
      }
      async fetchDidFail({ request: e }) {
        await this._queue.pushRequest({ request: e });
      }
    };
  let J = {
    cacheWillUpdate: async ({ response: e }) =>
      200 === e.status || 0 === e.status ? e : null,
  };
  function X(e) {
    return "string" == typeof e ? new Request(e) : e;
  }
  var Y = class {
      event;
      request;
      url;
      params;
      _cacheKeys = {};
      _strategy;
      _handlerDeferred;
      _extendLifetimePromises;
      _plugins;
      _pluginStateMap;
      constructor(e, t) {
        for (const a of ((this.event = t.event),
        (this.request = t.request),
        t.url && ((this.url = t.url), (this.params = t.params)),
        (this._strategy = e),
        (this._handlerDeferred = new p()),
        (this._extendLifetimePromises = []),
        (this._plugins = [...e.plugins]),
        (this._pluginStateMap = new Map()),
        this._plugins))
          this._pluginStateMap.set(a, {});
        this.event.waitUntil(this._handlerDeferred.promise);
      }
      async fetch(e) {
        let { event: t } = this,
          a = X(e),
          s = await this.getPreloadResponse();
        if (s) return s;
        let r = this.hasCallback("fetchDidFail") ? a.clone() : null;
        try {
          for (let e of this.iterateCallbacks("requestWillFetch"))
            a = await e({ request: a.clone(), event: t });
        } catch (e) {
          if (e instanceof Error)
            throw new l("plugin-error-request-will-fetch", {
              thrownErrorMessage: e.message,
            });
        }
        let i = a.clone();
        try {
          let e;
          for (let s of ((e = await fetch(
            a,
            "navigate" === a.mode ? void 0 : this._strategy.fetchOptions,
          )),
          this.iterateCallbacks("fetchDidSucceed")))
            e = await s({ event: t, request: i, response: e });
          return e;
        } catch (e) {
          throw (
            r &&
              (await this.runCallbacks("fetchDidFail", {
                error: e,
                event: t,
                originalRequest: r.clone(),
                request: i.clone(),
              })),
            e
          );
        }
      }
      async fetchAndCachePut(e) {
        let t = await this.fetch(e),
          a = t.clone();
        return (this.waitUntil(this.cachePut(e, a)), t);
      }
      async cacheMatch(e) {
        let t,
          a = X(e),
          { cacheName: s, matchOptions: r } = this._strategy,
          i = await this.getCacheKey(a, "read"),
          n = { ...r, cacheName: s };
        for (let e of ((t = await caches.match(i, n)),
        this.iterateCallbacks("cachedResponseWillBeUsed")))
          t =
            (await e({
              cacheName: s,
              matchOptions: r,
              cachedResponse: t,
              request: i,
              event: this.event,
            })) || void 0;
        return t;
      }
      async cachePut(e, t) {
        let a = X(e);
        await h(0);
        let s = await this.getCacheKey(a, "write");
        if (!t)
          throw new l("cache-put-with-no-response", {
            url: new URL(String(s.url), location.href).href.replace(
              RegExp(`^${location.origin}`),
              "",
            ),
          });
        let r = await this._ensureResponseSafeToCache(t);
        if (!r) return !1;
        let { cacheName: i, matchOptions: n } = this._strategy,
          c = await self.caches.open(i),
          o = this.hasCallback("cacheDidUpdate"),
          u = o ? await f(c, s.clone(), ["__WB_REVISION__"], n) : null;
        try {
          await c.put(s, o ? r.clone() : r);
        } catch (e) {
          if (e instanceof Error)
            throw ("QuotaExceededError" === e.name && (await m()), e);
        }
        for (let e of this.iterateCallbacks("cacheDidUpdate"))
          await e({
            cacheName: i,
            oldResponse: u,
            newResponse: r.clone(),
            request: s,
            event: this.event,
          });
        return !0;
      }
      async getCacheKey(e, t) {
        let a = `${e.url} | ${t}`;
        if (!this._cacheKeys[a]) {
          let s = e;
          for (let e of this.iterateCallbacks("cacheKeyWillBeUsed"))
            s = X(
              await e({
                mode: t,
                request: s,
                event: this.event,
                params: this.params,
              }),
            );
          this._cacheKeys[a] = s;
        }
        return this._cacheKeys[a];
      }
      hasCallback(e) {
        for (let t of this._strategy.plugins) if (e in t) return !0;
        return !1;
      }
      async runCallbacks(e, t) {
        for (let a of this.iterateCallbacks(e)) await a(t);
      }
      *iterateCallbacks(e) {
        for (let t of this._strategy.plugins)
          if ("function" == typeof t[e]) {
            let a = this._pluginStateMap.get(t),
              s = (s) => {
                let r = { ...s, state: a };
                return t[e](r);
              };
            yield s;
          }
      }
      waitUntil(e) {
        return (this._extendLifetimePromises.push(e), e);
      }
      async doneWaiting() {
        let e;
        for (; (e = this._extendLifetimePromises.shift());) await e;
      }
      destroy() {
        this._handlerDeferred.resolve(null);
      }
      async getPreloadResponse() {
        if (
          this.event instanceof FetchEvent &&
          "navigate" === this.event.request.mode &&
          "preloadResponse" in this.event
        )
          try {
            let e = await this.event.preloadResponse;
            if (e) return e;
          } catch (e) {
            return;
          }
      }
      async _ensureResponseSafeToCache(e) {
        let t = e,
          a = !1;
        for (let e of this.iterateCallbacks("cacheWillUpdate"))
          if (
            ((t =
              (await e({
                request: this.request,
                response: t,
                event: this.event,
              })) || void 0),
            (a = !0),
            !t)
          )
            break;
        return (!a && t && 200 !== t.status && (t = void 0), t);
      }
    },
    Z = class {
      cacheName;
      plugins;
      fetchOptions;
      matchOptions;
      constructor(e = {}) {
        ((this.cacheName = o(e.cacheName)),
          (this.plugins = e.plugins || []),
          (this.fetchOptions = e.fetchOptions),
          (this.matchOptions = e.matchOptions));
      }
      handle(e) {
        let [t] = this.handleAll(e);
        return t;
      }
      handleAll(e) {
        e instanceof FetchEvent && (e = { event: e, request: e.request });
        let t = e.event,
          a = "string" == typeof e.request ? new Request(e.request) : e.request,
          s = new Y(
            this,
            e.url
              ? { event: t, request: a, url: e.url, params: e.params }
              : { event: t, request: a },
          ),
          r = this._getResponse(s, a, t);
        return [r, this._awaitComplete(r, s, a, t)];
      }
      async _getResponse(e, t, a) {
        let s;
        await e.runCallbacks("handlerWillStart", { event: a, request: t });
        try {
          if (
            ((s = await this._handle(t, e)), void 0 === s || "error" === s.type)
          )
            throw new l("no-response", { url: t.url });
        } catch (r) {
          if (r instanceof Error) {
            for (let i of e.iterateCallbacks("handlerDidError"))
              if (void 0 !== (s = await i({ error: r, event: a, request: t })))
                break;
          }
          if (!s) throw r;
        }
        for (let r of e.iterateCallbacks("handlerWillRespond"))
          s = await r({ event: a, request: t, response: s });
        return s;
      }
      async _awaitComplete(e, t, a, s) {
        let r, i;
        try {
          r = await e;
        } catch {}
        try {
          (await t.runCallbacks("handlerDidRespond", {
            event: s,
            request: a,
            response: r,
          }),
            await t.doneWaiting());
        } catch (e) {
          e instanceof Error && (i = e);
        }
        if (
          (await t.runCallbacks("handlerDidComplete", {
            event: s,
            request: a,
            response: r,
            error: i,
          }),
          t.destroy(),
          i)
        )
          throw i;
      }
    },
    ee = class extends Z {
      _networkTimeoutSeconds;
      constructor(e = {}) {
        (super(e),
          this.plugins.some((e) => "cacheWillUpdate" in e) ||
            this.plugins.unshift(J),
          (this._networkTimeoutSeconds = e.networkTimeoutSeconds || 0));
      }
      async _handle(e, t) {
        let a,
          s = [],
          r = [];
        if (this._networkTimeoutSeconds) {
          let { id: i, promise: n } = this._getTimeoutPromise({
            request: e,
            logs: s,
            handler: t,
          });
          ((a = i), r.push(n));
        }
        let i = this._getNetworkPromise({
          timeoutId: a,
          request: e,
          logs: s,
          handler: t,
        });
        r.push(i);
        let n = await t.waitUntil(
          (async () => (await t.waitUntil(Promise.race(r))) || (await i))(),
        );
        if (!n) throw new l("no-response", { url: e.url });
        return n;
      }
      _getTimeoutPromise({ request: e, logs: t, handler: a }) {
        let s;
        return {
          promise: new Promise((t) => {
            s = setTimeout(async () => {
              t(await a.cacheMatch(e));
            }, 1e3 * this._networkTimeoutSeconds);
          }),
          id: s,
        };
      }
      async _getNetworkPromise({
        timeoutId: e,
        request: t,
        logs: a,
        handler: s,
      }) {
        let r, i;
        try {
          i = await s.fetchAndCachePut(t);
        } catch (e) {
          e instanceof Error && (r = e);
        }
        return (
          e && clearTimeout(e),
          (r || !i) && (i = await s.cacheMatch(t)),
          i
        );
      }
    },
    et = class extends Z {
      _networkTimeoutSeconds;
      constructor(e = {}) {
        (super(e),
          (this._networkTimeoutSeconds = e.networkTimeoutSeconds || 0));
      }
      async _handle(e, t) {
        let a, s;
        try {
          let a = [t.fetch(e)];
          if (this._networkTimeoutSeconds) {
            let e = h(1e3 * this._networkTimeoutSeconds);
            a.push(e);
          }
          if (!(s = await Promise.race(a)))
            throw Error(
              `Timed out the network response after ${this._networkTimeoutSeconds} seconds.`,
            );
        } catch (e) {
          e instanceof Error && (a = e);
        }
        if (!s) throw new l("no-response", { url: e.url, error: a });
        return s;
      }
    };
  let ea = (e) => (e && "object" == typeof e ? e : { handle: e });
  var es = class {
      handler;
      match;
      method;
      catchHandler;
      constructor(e, t, a = "GET") {
        ((this.handler = ea(t)), (this.match = e), (this.method = a));
      }
      setCatchHandler(e) {
        this.catchHandler = ea(e);
      }
    },
    er = class e extends Z {
      _fallbackToNetwork;
      static defaultPrecacheCacheabilityPlugin = {
        cacheWillUpdate: async ({ response: e }) =>
          !e || e.status >= 400 ? null : e,
      };
      static copyRedirectedCacheableResponsesPlugin = {
        cacheWillUpdate: async ({ response: e }) =>
          e.redirected ? await O(e) : e,
      };
      constructor(t = {}) {
        ((t.cacheName = c(t.cacheName)),
          super(t),
          (this._fallbackToNetwork = !1 !== t.fallbackToNetwork),
          this.plugins.push(e.copyRedirectedCacheableResponsesPlugin));
      }
      async _handle(e, t) {
        let a = await t.getPreloadResponse();
        if (a) return a;
        let s = await t.cacheMatch(e);
        return (
          s ||
          (t.event && "install" === t.event.type
            ? await this._handleInstall(e, t)
            : await this._handleFetch(e, t))
        );
      }
      async _handleFetch(e, t) {
        let a,
          s = t.params || {};
        if (this._fallbackToNetwork) {
          let r = s.integrity,
            i = e.integrity,
            n = !i || i === r;
          ((a = await t.fetch(
            new Request(e, {
              integrity: "no-cors" !== e.mode ? i || r : void 0,
            }),
          )),
            r &&
              n &&
              "no-cors" !== e.mode &&
              (this._useDefaultCacheabilityPluginIfNeeded(),
              await t.cachePut(e, a.clone())));
        } else
          throw new l("missing-precache-entry", {
            cacheName: this.cacheName,
            url: e.url,
          });
        return a;
      }
      async _handleInstall(e, t) {
        this._useDefaultCacheabilityPluginIfNeeded();
        let a = await t.fetch(e);
        if (!(await t.cachePut(e, a.clone())))
          throw new l("bad-precaching-response", {
            url: e.url,
            status: a.status,
          });
        return a;
      }
      _useDefaultCacheabilityPluginIfNeeded() {
        let t = null,
          a = 0;
        for (let [s, r] of this.plugins.entries())
          r !== e.copyRedirectedCacheableResponsesPlugin &&
            (r === e.defaultPrecacheCacheabilityPlugin && (t = s),
            r.cacheWillUpdate && a++);
        0 === a
          ? this.plugins.push(e.defaultPrecacheCacheabilityPlugin)
          : a > 1 && null !== t && this.plugins.splice(t, 1);
      }
    },
    ei = class extends es {
      _allowlist;
      _denylist;
      constructor(e, { allowlist: t = [/./], denylist: a = [] } = {}) {
        (super((e) => this._match(e), e),
          (this._allowlist = t),
          (this._denylist = a));
      }
      _match({ url: e, request: t }) {
        if (t && "navigate" !== t.mode) return !1;
        let a = e.pathname + e.search;
        for (let e of this._denylist) if (e.test(a)) return !1;
        return !!this._allowlist.some((e) => e.test(a));
      }
    },
    en = class extends es {
      constructor(e, t, a) {
        super(
          ({ url: t }) => {
            let a = e.exec(t.href);
            if (a)
              return t.origin !== location.origin && 0 !== a.index
                ? void 0
                : a.slice(1);
          },
          t,
          a,
        );
      }
    };
  let ec = (e) => {
    if (!e) throw new l("add-to-cache-list-unexpected-type", { entry: e });
    if ("string" == typeof e) {
      let t = new URL(e, location.href);
      return { cacheKey: t.href, url: t.href };
    }
    let { revision: t, url: a } = e;
    if (!a) throw new l("add-to-cache-list-unexpected-type", { entry: e });
    if (!t) {
      let e = new URL(a, location.href);
      return { cacheKey: e.href, url: e.href };
    }
    let s = new URL(a, location.href),
      r = new URL(a, location.href);
    return (
      s.searchParams.set("__WB_REVISION__", t),
      { cacheKey: s.href, url: r.href }
    );
  };
  var eo = class {
    updatedURLs = [];
    notUpdatedURLs = [];
    handlerWillStart = async ({ request: e, state: t }) => {
      t && (t.originalRequest = e);
    };
    cachedResponseWillBeUsed = async ({
      event: e,
      state: t,
      cachedResponse: a,
    }) => {
      if (
        "install" === e.type &&
        t?.originalRequest &&
        t.originalRequest instanceof Request
      ) {
        let e = t.originalRequest.url;
        a ? this.notUpdatedURLs.push(e) : this.updatedURLs.push(e);
      }
      return a;
    };
  };
  let el = async (e, t, a) => {
    let s = t.map((e, t) => ({ index: t, item: e })),
      r = async () => {
        let e = [];
        for (;;) {
          let t = s.pop();
          if (!t) return e;
          let r = await a(t.item);
          e.push({ result: r, index: t.index });
        }
      },
      i = Array(s.length);
    for (let t of await Promise.all(Array.from({ length: e }, r)))
      for (let e of t) i[e.index] = e.result;
    return i;
  };
  "u" > typeof navigator &&
    /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  let eh = "cache-entries",
    eu = (e) => {
      let t = new URL(e, location.href);
      return ((t.hash = ""), t.href);
    };
  var ed = class {
      _cacheName;
      _db = null;
      constructor(e) {
        this._cacheName = e;
      }
      _getId(e) {
        return `${this._cacheName}|${eu(e)}`;
      }
      _upgradeDb(e) {
        let t = e.createObjectStore(eh, { keyPath: "id" });
        (t.createIndex("cacheName", "cacheName", { unique: !1 }),
          t.createIndex("timestamp", "timestamp", { unique: !1 }));
      }
      _upgradeDbAndDeleteOldDbs(e) {
        (this._upgradeDb(e),
          this._cacheName &&
            (function (e, { blocked: t } = {}) {
              let a = indexedDB.deleteDatabase(e);
              (t && a.addEventListener("blocked", (e) => t(e.oldVersion, e)),
                E(a).then(() => void 0));
            })(this._cacheName));
      }
      async setTimestamp(e, t) {
        e = eu(e);
        let a = {
            id: this._getId(e),
            cacheName: this._cacheName,
            url: e,
            timestamp: t,
          },
          s = (await this.getDb()).transaction(eh, "readwrite", {
            durability: "relaxed",
          });
        (await s.store.put(a), await s.done);
      }
      async getTimestamp(e) {
        return (await (await this.getDb()).get(eh, this._getId(e)))?.timestamp;
      }
      async expireEntries(e, t) {
        let a = await (
            await this.getDb()
          )
            .transaction(eh, "readwrite")
            .store.index("timestamp")
            .openCursor(null, "prev"),
          s = [],
          r = 0;
        for (; a;) {
          let i = a.value;
          (i.cacheName === this._cacheName &&
            ((e && i.timestamp < e) || (t && r >= t)
              ? (a.delete(), s.push(i.url))
              : r++),
            (a = await a.continue()));
        }
        return s;
      }
      async getDb() {
        return (
          this._db ||
            (this._db = await D("serwist-expiration", 1, {
              upgrade: this._upgradeDbAndDeleteOldDbs.bind(this),
            })),
          this._db
        );
      }
    },
    ef = class {
      _isRunning = !1;
      _rerunRequested = !1;
      _maxEntries;
      _maxAgeSeconds;
      _matchOptions;
      _cacheName;
      _timestampModel;
      constructor(e, t = {}) {
        ((this._maxEntries = t.maxEntries),
          (this._maxAgeSeconds = t.maxAgeSeconds),
          (this._matchOptions = t.matchOptions),
          (this._cacheName = e),
          (this._timestampModel = new ed(e)));
      }
      async expireEntries() {
        if (this._isRunning) {
          this._rerunRequested = !0;
          return;
        }
        this._isRunning = !0;
        let e = this._maxAgeSeconds
            ? Date.now() - 1e3 * this._maxAgeSeconds
            : 0,
          t = await this._timestampModel.expireEntries(e, this._maxEntries),
          a = await self.caches.open(this._cacheName);
        for (let e of t) await a.delete(e, this._matchOptions);
        ((this._isRunning = !1),
          this._rerunRequested &&
            ((this._rerunRequested = !1), this.expireEntries()));
      }
      async updateTimestamp(e) {
        await this._timestampModel.setTimestamp(e, Date.now());
      }
      async isURLExpired(e) {
        if (!this._maxAgeSeconds) return !1;
        let t = await this._timestampModel.getTimestamp(e),
          a = Date.now() - 1e3 * this._maxAgeSeconds;
        return void 0 === t || t < a;
      }
      async delete() {
        ((this._rerunRequested = !1),
          await this._timestampModel.expireEntries(1 / 0));
      }
    },
    ep = class {
      _config;
      _cacheExpirations;
      constructor(e = {}) {
        ((this._config = e),
          (this._cacheExpirations = new Map()),
          this._config.maxAgeFrom || (this._config.maxAgeFrom = "last-fetched"),
          this._config.purgeOnQuotaError &&
            ((e) => {
              u.add(e);
            })(() => this.deleteCacheAndMetadata()));
      }
      _getCacheExpiration(e) {
        if (e === o()) throw new l("expire-custom-caches-only");
        let t = this._cacheExpirations.get(e);
        return (
          t ||
            ((t = new ef(e, this._config)), this._cacheExpirations.set(e, t)),
          t
        );
      }
      cachedResponseWillBeUsed({
        event: e,
        cacheName: t,
        request: a,
        cachedResponse: s,
      }) {
        if (!s) return null;
        let r = this._isResponseDateFresh(s),
          i = this._getCacheExpiration(t),
          n = "last-used" === this._config.maxAgeFrom,
          c = (async () => {
            (n && (await i.updateTimestamp(a.url)), await i.expireEntries());
          })();
        try {
          e.waitUntil(c);
        } catch {}
        return r ? s : null;
      }
      _isResponseDateFresh(e) {
        if ("last-used" === this._config.maxAgeFrom) return !0;
        let t = Date.now();
        if (!this._config.maxAgeSeconds) return !0;
        let a = this._getDateHeaderTimestamp(e);
        return null === a || a >= t - 1e3 * this._config.maxAgeSeconds;
      }
      _getDateHeaderTimestamp(e) {
        if (!e.headers.has("date")) return null;
        let t = new Date(e.headers.get("date")).getTime();
        return Number.isNaN(t) ? null : t;
      }
      async cacheDidUpdate({ cacheName: e, request: t }) {
        let a = this._getCacheExpiration(e);
        (await a.updateTimestamp(t.url), await a.expireEntries());
      }
      async deleteCacheAndMetadata() {
        for (let [e, t] of this._cacheExpirations)
          (await self.caches.delete(e), await t.delete());
        this._cacheExpirations = new Map();
      }
    };
  let em = /^\/(\w+\/)?collect/,
    eg = ({ serwist: e, cacheName: t, ...a }) => {
      let s,
        r,
        c = t || n(i.googleAnalytics),
        o = new z("serwist-google-analytics", {
          maxRetentionTime: 2880,
          onSync: async ({ queue: e }) => {
            let t;
            for (; (t = await e.shiftRequest());) {
              let { request: s, timestamp: r } = t,
                i = new URL(s.url);
              try {
                let e =
                    "POST" === s.method
                      ? new URLSearchParams(await s.clone().text())
                      : i.searchParams,
                  t = r - (Number(e.get("qt")) || 0),
                  n = Date.now() - t;
                if ((e.set("qt", String(n)), a.parameterOverrides))
                  for (let t of Object.keys(a.parameterOverrides)) {
                    let s = a.parameterOverrides[t];
                    e.set(t, s);
                  }
                ("function" == typeof a.hitFilter && a.hitFilter.call(null, e),
                  await fetch(
                    new Request(i.origin + i.pathname, {
                      body: e.toString(),
                      method: "POST",
                      mode: "cors",
                      credentials: "omit",
                      headers: { "Content-Type": "text/plain" },
                    }),
                  ));
              } catch (a) {
                throw (await e.unshiftRequest(t), a);
              }
            }
          },
        });
      for (let t of [
        new es(
          ({ url: e }) =>
            "www.googletagmanager.com" === e.hostname &&
            "/gtm.js" === e.pathname,
          new ee({ cacheName: c }),
          "GET",
        ),
        new es(
          ({ url: e }) =>
            "www.google-analytics.com" === e.hostname &&
            "/analytics.js" === e.pathname,
          new ee({ cacheName: c }),
          "GET",
        ),
        new es(
          ({ url: e }) =>
            "www.googletagmanager.com" === e.hostname &&
            "/gtag/js" === e.pathname,
          new ee({ cacheName: c }),
          "GET",
        ),
        new es(
          (s = ({ url: e }) =>
            "www.google-analytics.com" === e.hostname && em.test(e.pathname)),
          (r = new et({ plugins: [o] })),
          "GET",
        ),
        new es(s, r, "POST"),
      ])
        e.registerRoute(t);
    };
  var ew = class {
      _fallbackUrls;
      _serwist;
      constructor({ fallbackUrls: e, serwist: t }) {
        ((this._fallbackUrls = e), (this._serwist = t));
      }
      async handlerDidError(e) {
        for (let t of this._fallbackUrls)
          if ("string" == typeof t) {
            let e = await this._serwist.matchPrecache(t);
            if (void 0 !== e) return e;
          } else if (t.matcher(e)) {
            let e = await this._serwist.matchPrecache(t.url);
            if (void 0 !== e) return e;
          }
      }
    },
    ey = class extends Z {
      async _handle(e, t) {
        let a,
          s = await t.cacheMatch(e);
        if (s);
        else
          try {
            s = await t.fetchAndCachePut(e);
          } catch (e) {
            e instanceof Error && (a = e);
          }
        if (!s) throw new l("no-response", { url: e.url, error: a });
        return s;
      }
    },
    e_ = class extends Z {
      constructor(e = {}) {
        (super(e),
          this.plugins.some((e) => "cacheWillUpdate" in e) ||
            this.plugins.unshift(J));
      }
      async _handle(e, t) {
        let a,
          s = t.fetchAndCachePut(e).catch(() => {});
        t.waitUntil(s);
        let r = await t.cacheMatch(e);
        if (r);
        else
          try {
            r = await s;
          } catch (e) {
            e instanceof Error && (a = e);
          }
        if (!r) throw new l("no-response", { url: e.url, error: a });
        return r;
      }
    },
    eb = class extends es {
      constructor(e, t) {
        super(({ request: a }) => {
          let s = e.getUrlsToPrecacheKeys();
          for (let r of (function* (
            e,
            {
              directoryIndex: t = "index.html",
              ignoreURLParametersMatching: a = [/^utm_/, /^fbclid$/],
              cleanURLs: s = !0,
              urlManipulation: r,
            } = {},
          ) {
            let i = new URL(e, location.href);
            ((i.hash = ""), yield i.href);
            let n = ((e, t = []) => {
              for (let a of [...e.searchParams.keys()])
                t.some((e) => e.test(a)) && e.searchParams.delete(a);
              return e;
            })(i, a);
            if ((yield n.href, t && n.pathname.endsWith("/"))) {
              let e = new URL(n.href);
              ((e.pathname += t), yield e.href);
            }
            if (s) {
              let e = new URL(n.href);
              ((e.pathname += ".html"), yield e.href);
            }
            if (r) for (let e of r({ url: i })) yield e.href;
          })(a.url, t)) {
            let t = s.get(r);
            if (t)
              return {
                cacheKey: t,
                integrity: e.getIntegrityForPrecacheKey(t),
              };
          }
        }, e.precacheStrategy);
      }
    },
    ev = class {
      _precacheController;
      constructor({ precacheController: e }) {
        this._precacheController = e;
      }
      cacheKeyWillBeUsed = async ({ request: e, params: t }) => {
        let a =
          t?.cacheKey || this._precacheController.getPrecacheKeyForUrl(e.url);
        return a ? new Request(a, { headers: e.headers }) : e;
      };
    },
    eR = class {
      _urlsToCacheKeys = new Map();
      _urlsToCacheModes = new Map();
      _cacheKeysToIntegrities = new Map();
      _concurrentPrecaching;
      _precacheStrategy;
      _routes;
      _defaultHandlerMap;
      _catchHandler;
      _requestRules;
      constructor({
        precacheEntries: e,
        precacheOptions: t,
        skipWaiting: a = !1,
        importScripts: s,
        navigationPreload: r = !1,
        cacheId: n,
        clientsClaim: o = !1,
        runtimeCaching: l,
        offlineAnalyticsConfig: h,
        disableDevLogs: u = !1,
        fallbacks: d,
        requestRules: f,
      } = {}) {
        const {
          precacheStrategyOptions: p,
          precacheRouteOptions: m,
          precacheMiscOptions: g,
        } = ((e, t = {}) => {
          let {
            cacheName: a,
            plugins: s = [],
            fetchOptions: r,
            matchOptions: i,
            fallbackToNetwork: n,
            directoryIndex: o,
            ignoreURLParametersMatching: l,
            cleanURLs: h,
            urlManipulation: u,
            cleanupOutdatedCaches: d,
            concurrency: f = 10,
            navigateFallback: p,
            navigateFallbackAllowlist: m,
            navigateFallbackDenylist: g,
          } = t ?? {};
          return {
            precacheStrategyOptions: {
              cacheName: c(a),
              plugins: [...s, new ev({ precacheController: e })],
              fetchOptions: r,
              matchOptions: i,
              fallbackToNetwork: n,
            },
            precacheRouteOptions: {
              directoryIndex: o,
              ignoreURLParametersMatching: l,
              cleanURLs: h,
              urlManipulation: u,
            },
            precacheMiscOptions: {
              cleanupOutdatedCaches: d,
              concurrency: f,
              navigateFallback: p,
              navigateFallbackAllowlist: m,
              navigateFallbackDenylist: g,
            },
          };
        })(this, t);
        if (
          ((this._concurrentPrecaching = g.concurrency),
          (this._precacheStrategy = new er(p)),
          (this._routes = new Map()),
          (this._defaultHandlerMap = new Map()),
          (this._requestRules = f),
          (this.handleInstall = this.handleInstall.bind(this)),
          (this.handleActivate = this.handleActivate.bind(this)),
          (this.handleFetch = this.handleFetch.bind(this)),
          (this.handleCache = this.handleCache.bind(this)),
          s && s.length > 0 && self.importScripts(...s),
          r &&
            self.registration?.navigationPreload &&
            self.addEventListener("activate", (e) => {
              e.waitUntil(
                self.registration.navigationPreload.enable().then(() => {}),
              );
            }),
          void 0 !== n &&
            ((e) => {
              var t = e;
              for (let e of Object.keys(i))
                ((e) => {
                  let a = t[e];
                  "string" == typeof a && (i[e] = a);
                })(e);
            })({ prefix: n }),
          a
            ? self.skipWaiting()
            : self.addEventListener("message", (e) => {
                e.data && "SKIP_WAITING" === e.data.type && self.skipWaiting();
              }),
          o && self.addEventListener("activate", () => self.clients.claim()),
          e && e.length > 0 && this.addToPrecacheList(e),
          g.cleanupOutdatedCaches &&
            ((e) => {
              self.addEventListener("activate", (t) => {
                t.waitUntil(w(c(e)).then((e) => {}));
              });
            })(p.cacheName),
          this.registerRoute(new eb(this, m)),
          g.navigateFallback &&
            this.registerRoute(
              new ei(this.createHandlerBoundToUrl(g.navigateFallback), {
                allowlist: g.navigateFallbackAllowlist,
                denylist: g.navigateFallbackDenylist,
              }),
            ),
          void 0 !== h &&
            ("boolean" == typeof h
              ? h && eg({ serwist: this })
              : eg({ ...h, serwist: this })),
          void 0 !== l)
        ) {
          if (void 0 !== d) {
            const e = new ew({ fallbackUrls: d.entries, serwist: this });
            l.forEach((t) => {
              t.handler instanceof Z &&
                !t.handler.plugins.some((e) => "handlerDidError" in e) &&
                t.handler.plugins.push(e);
            });
          }
          for (const e of l)
            this.registerCapture(e.matcher, e.handler, e.method);
        }
        u && (self.__WB_DISABLE_DEV_LOGS = !0);
      }
      get precacheStrategy() {
        return this._precacheStrategy;
      }
      get routes() {
        return this._routes;
      }
      addEventListeners() {
        (self.addEventListener("install", this.handleInstall),
          self.addEventListener("activate", this.handleActivate),
          self.addEventListener("fetch", this.handleFetch),
          self.addEventListener("message", this.handleCache));
      }
      addToPrecacheList(e) {
        let t = [];
        for (let a of e) {
          "string" == typeof a
            ? t.push(a)
            : a && !a.integrity && void 0 === a.revision && t.push(a.url);
          let { cacheKey: e, url: s } = ec(a),
            r = "string" != typeof a && a.revision ? "reload" : "default";
          if (
            this._urlsToCacheKeys.has(s) &&
            this._urlsToCacheKeys.get(s) !== e
          )
            throw new l("add-to-cache-list-conflicting-entries", {
              firstEntry: this._urlsToCacheKeys.get(s),
              secondEntry: e,
            });
          if ("string" != typeof a && a.integrity) {
            if (
              this._cacheKeysToIntegrities.has(e) &&
              this._cacheKeysToIntegrities.get(e) !== a.integrity
            )
              throw new l("add-to-cache-list-conflicting-integrities", {
                url: s,
              });
            this._cacheKeysToIntegrities.set(e, a.integrity);
          }
          (this._urlsToCacheKeys.set(s, e), this._urlsToCacheModes.set(s, r));
        }
        t.length > 0 &&
          console.warn(`Serwist is precaching URLs without revision info: ${t.join(", ")}
This is generally NOT safe. Learn more at https://bit.ly/wb-precache`);
      }
      handleInstall(e) {
        return (
          this.registerRequestRules(e),
          y(e, async () => {
            let t = new eo();
            (this.precacheStrategy.plugins.push(t),
              await el(
                this._concurrentPrecaching,
                Array.from(this._urlsToCacheKeys.entries()),
                async ([t, a]) => {
                  let s = this._cacheKeysToIntegrities.get(a),
                    r = this._urlsToCacheModes.get(t),
                    i = new Request(t, {
                      integrity: s,
                      cache: r,
                      credentials: "same-origin",
                    });
                  await Promise.all(
                    this.precacheStrategy.handleAll({
                      event: e,
                      request: i,
                      url: new URL(i.url),
                      params: { cacheKey: a },
                    }),
                  );
                },
              ));
            let { updatedURLs: a, notUpdatedURLs: s } = t;
            return { updatedURLs: a, notUpdatedURLs: s };
          })
        );
      }
      async registerRequestRules(e) {
        if (this._requestRules && e?.addRoutes)
          try {
            (await e.addRoutes(this._requestRules),
              (this._requestRules = void 0));
          } catch (e) {
            throw e;
          }
      }
      handleActivate(e) {
        return y(e, async () => {
          let e = await self.caches.open(this.precacheStrategy.cacheName),
            t = await e.keys(),
            a = new Set(this._urlsToCacheKeys.values()),
            s = [];
          for (let r of t) a.has(r.url) || (await e.delete(r), s.push(r.url));
          return { deletedCacheRequests: s };
        });
      }
      handleFetch(e) {
        let { request: t } = e,
          a = this.handleRequest({ request: t, event: e });
        a && e.respondWith(a);
      }
      handleCache(e) {
        if (e.data && "CACHE_URLS" === e.data.type) {
          let { payload: t } = e.data,
            a = Promise.all(
              t.urlsToCache.map((t) => {
                let a;
                return (
                  (a =
                    "string" == typeof t ? new Request(t) : new Request(...t)),
                  this.handleRequest({ request: a, event: e })
                );
              }),
            );
          (e.waitUntil(a),
            e.ports?.[0] && a.then(() => e.ports[0].postMessage(!0)));
        }
      }
      setDefaultHandler(e, t = "GET") {
        this._defaultHandlerMap.set(t, ea(e));
      }
      setCatchHandler(e) {
        this._catchHandler = ea(e);
      }
      registerCapture(e, t, a) {
        let s = ((e, t, a) => {
          if ("string" == typeof e) {
            let s = new URL(e, location.href);
            return new es(({ url: e }) => e.href === s.href, t, a);
          }
          if (e instanceof RegExp) return new en(e, t, a);
          if ("function" == typeof e) return new es(e, t, a);
          if (e instanceof es) return e;
          throw new l("unsupported-route-type", {
            moduleName: "serwist",
            funcName: "parseRoute",
            paramName: "capture",
          });
        })(e, t, a);
        return (this.registerRoute(s), s);
      }
      registerRoute(e) {
        (this._routes.has(e.method) || this._routes.set(e.method, []),
          this._routes.get(e.method).push(e));
      }
      unregisterRoute(e) {
        if (!this._routes.has(e.method))
          throw new l("unregister-route-but-not-found-with-method", {
            method: e.method,
          });
        let t = this._routes.get(e.method).indexOf(e);
        if (t > -1) this._routes.get(e.method).splice(t, 1);
        else throw new l("unregister-route-route-not-registered");
      }
      getUrlsToPrecacheKeys() {
        return this._urlsToCacheKeys;
      }
      getPrecachedUrls() {
        return [...this._urlsToCacheKeys.keys()];
      }
      getPrecacheKeyForUrl(e) {
        let t = new URL(e, location.href);
        return this._urlsToCacheKeys.get(t.href);
      }
      getIntegrityForPrecacheKey(e) {
        return this._cacheKeysToIntegrities.get(e);
      }
      async matchPrecache(e) {
        let t = e instanceof Request ? e.url : e,
          a = this.getPrecacheKeyForUrl(t);
        if (a)
          return (
            await self.caches.open(this.precacheStrategy.cacheName)
          ).match(a);
      }
      createHandlerBoundToUrl(e) {
        let t = this.getPrecacheKeyForUrl(e);
        if (!t) throw new l("non-precached-url", { url: e });
        return (a) => (
          (a.request = new Request(e)),
          (a.params = { cacheKey: t, ...a.params }),
          this.precacheStrategy.handle(a)
        );
      }
      handleRequest({ request: e, event: t }) {
        let a,
          s = new URL(e.url, location.href);
        if (!s.protocol.startsWith("http")) return;
        let r = s.origin === location.origin,
          { params: i, route: n } = this.findMatchingRoute({
            event: t,
            request: e,
            sameOrigin: r,
            url: s,
          }),
          c = n?.handler,
          o = e.method;
        if (
          (!c &&
            this._defaultHandlerMap.has(o) &&
            (c = this._defaultHandlerMap.get(o)),
          !c)
        )
          return;
        try {
          a = c.handle({ url: s, request: e, event: t, params: i });
        } catch (e) {
          a = Promise.reject(e);
        }
        let l = n?.catchHandler;
        return (
          a instanceof Promise &&
            (this._catchHandler || l) &&
            (a = a.catch(async (a) => {
              if (l)
                try {
                  return await l.handle({
                    url: s,
                    request: e,
                    event: t,
                    params: i,
                  });
                } catch (e) {
                  e instanceof Error && (a = e);
                }
              if (this._catchHandler)
                return this._catchHandler.handle({
                  url: s,
                  request: e,
                  event: t,
                });
              throw a;
            })),
          a
        );
      }
      findMatchingRoute({ url: e, sameOrigin: t, request: a, event: s }) {
        for (let r of this._routes.get(a.method) || []) {
          let i,
            n = r.match({ url: e, sameOrigin: t, request: a, event: s });
          if (n)
            return (
              (Array.isArray((i = n)) && 0 === i.length) ||
              (n.constructor === Object && 0 === Object.keys(n).length)
                ? (i = void 0)
                : "boolean" == typeof n && (i = void 0),
              { route: r, params: i }
            );
        }
        return {};
      }
    };
  let eq = [
    "/api",
    "/login",
    "/logout",
    "/register",
    "/forgot-password",
    "/create-password",
    "/auth",
    "/uploads",
  ];
  function eE({ request: e, url: t, sameOrigin: a }) {
    var s;
    return (
      a &&
      "GET" === e.method &&
      ((s = t.pathname), !eq.some((e) => s === e || s.startsWith(`${e}/`)))
    );
  }
  let { names: ex, limits: eD } = {
      names: {
        staticAssets: "biznex-static-v1",
        fonts: "biznex-fonts-v1",
        images: "biznex-images-v1",
      },
      limits: {
        fonts: { maxEntries: 20, maxAgeSeconds: 31536e3 },
        images: { maxEntries: 60, maxAgeSeconds: 2592e3 },
        staticAssets: { maxEntries: 150, maxAgeSeconds: 2592e3 },
      },
    },
    eS = [
      {
        matcher: (e) => eE(e) && e.url.pathname.startsWith("/_next/static/"),
        handler: new ey({
          cacheName: ex.staticAssets,
          plugins: [new ep({ ...eD.staticAssets, maxAgeFrom: "last-used" })],
        }),
      },
      {
        matcher: (e) => eE(e) && "font" === e.request.destination,
        handler: new ey({
          cacheName: ex.fonts,
          plugins: [new ep({ ...eD.fonts, maxAgeFrom: "last-used" })],
        }),
      },
      {
        matcher: (e) =>
          eE(e) &&
          "image" === e.request.destination &&
          !e.url.pathname.startsWith("/_next/image"),
        handler: new e_({
          cacheName: ex.images,
          plugins: [new ep({ ...eD.images, maxAgeFrom: "last-used" })],
        }),
      },
    ];
  (new eR({
    precacheEntries: [
      {
        revision: "13b2f656a90f1b857670c72a7f5f27e9",
        url: "/_next/static/0_UlEwn-k-v5IS9N7n6I1/_buildManifest.js",
      },
      {
        revision: "b6652df95db52feb4daf4eca35380933",
        url: "/_next/static/0_UlEwn-k-v5IS9N7n6I1/_ssgManifest.js",
      },
      { revision: null, url: "/_next/static/chunks/1115-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/128-abaf2195eb877e19.js" },
      { revision: null, url: "/_next/static/chunks/1280-e7125f06a185b338.js" },
      { revision: null, url: "/_next/static/chunks/1334-78844b5e9d1d8a1b.js" },
      { revision: null, url: "/_next/static/chunks/1397-d4e91dbd19170309.js" },
      { revision: null, url: "/_next/static/chunks/1478-bd3df55084238fa3.js" },
      { revision: null, url: "/_next/static/chunks/1540-14137ad8f4035e89.js" },
      { revision: null, url: "/_next/static/chunks/163-5569059179bb7f94.js" },
      {
        revision: null,
        url: "/_next/static/chunks/164f4fb6-0ed688c0d4974e9a.js",
      },
      { revision: null, url: "/_next/static/chunks/1785-ab8f3539988c8ef4.js" },
      { revision: null, url: "/_next/static/chunks/1966.b8f83f7ba376c962.js" },
      { revision: null, url: "/_next/static/chunks/1992.6b081bd90b619188.js" },
      { revision: null, url: "/_next/static/chunks/2-baf53abd6f3de31a.js" },
      { revision: null, url: "/_next/static/chunks/2019-a41c46af13f4a4c4.js" },
      { revision: null, url: "/_next/static/chunks/2160-4c0745aaf764d500.js" },
      {
        revision: null,
        url: "/_next/static/chunks/2170a4aa-d54b305c3bc2e2e2.js",
      },
      { revision: null, url: "/_next/static/chunks/2329-9c89f8cf8e3c935a.js" },
      { revision: null, url: "/_next/static/chunks/2337-d3b4cf1c73eb7982.js" },
      { revision: null, url: "/_next/static/chunks/237-e5818ef0c9015e24.js" },
      { revision: null, url: "/_next/static/chunks/2372-39cb0d1a0fd25ae8.js" },
      { revision: null, url: "/_next/static/chunks/2386-3de4623b0a309069.js" },
      { revision: null, url: "/_next/static/chunks/2398-aa8ca26a12033a36.js" },
      { revision: null, url: "/_next/static/chunks/2419-8831c0eab67286bf.js" },
      { revision: null, url: "/_next/static/chunks/2536-9af5b736b5604806.js" },
      { revision: null, url: "/_next/static/chunks/2544-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/2834-7daad507186269e4.js" },
      { revision: null, url: "/_next/static/chunks/2854-5fbab9fb22e2a7ed.js" },
      { revision: null, url: "/_next/static/chunks/290-812992d293a5b5f3.js" },
      { revision: null, url: "/_next/static/chunks/2960-5d528399dafef2fc.js" },
      {
        revision: null,
        url: "/_next/static/chunks/2f0b94e8-42b78e3e2fa16a91.js",
      },
      { revision: null, url: "/_next/static/chunks/3020-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/3120-480c173959851474.js" },
      { revision: null, url: "/_next/static/chunks/3258-4152e902caa6b4af.js" },
      { revision: null, url: "/_next/static/chunks/3330-f3dfcf7a14c0647f.js" },
      { revision: null, url: "/_next/static/chunks/3718-b5b43719fa2fc98e.js" },
      { revision: null, url: "/_next/static/chunks/3899.3f761f7e3a944e8c.js" },
      { revision: null, url: "/_next/static/chunks/3944-cb6507a34ccdb7f3.js" },
      { revision: null, url: "/_next/static/chunks/4003-f60613cbd715bcf9.js" },
      { revision: null, url: "/_next/static/chunks/4110-796a21b7066b65c9.js" },
      { revision: null, url: "/_next/static/chunks/4128-c54359f6d9d4d8fd.js" },
      { revision: null, url: "/_next/static/chunks/4400-15dd1db4c71fcdee.js" },
      { revision: null, url: "/_next/static/chunks/4429.6b54a3b04e7996e2.js" },
      { revision: null, url: "/_next/static/chunks/4431-655d58d30cbbc33e.js" },
      { revision: null, url: "/_next/static/chunks/4519-2dc231b0f480a798.js" },
      { revision: null, url: "/_next/static/chunks/4581-b60a58ec7fab5074.js" },
      { revision: null, url: "/_next/static/chunks/4612-b86e7a7d8ff838da.js" },
      { revision: null, url: "/_next/static/chunks/473-5fbab9fb22e2a7ed.js" },
      { revision: null, url: "/_next/static/chunks/4754-e2bb0cc7a0501b02.js" },
      { revision: null, url: "/_next/static/chunks/480-acd30e768c3283f2.js" },
      { revision: null, url: "/_next/static/chunks/4814-fb44ae57f20abfdc.js" },
      { revision: null, url: "/_next/static/chunks/4997-d5d730e838b454c9.js" },
      {
        revision: null,
        url: "/_next/static/chunks/4bd1b696-e356ca5ba0218e27.js",
      },
      { revision: null, url: "/_next/static/chunks/5133-b97e12ba036e3a7b.js" },
      { revision: null, url: "/_next/static/chunks/5162-ece90f594057c6b7.js" },
      { revision: null, url: "/_next/static/chunks/5174-550c82d44ce7e9d5.js" },
      { revision: null, url: "/_next/static/chunks/520-e0d0736789d44fbe.js" },
      { revision: null, url: "/_next/static/chunks/5235-5fbab9fb22e2a7ed.js" },
      { revision: null, url: "/_next/static/chunks/5324-e2cfcc3227953b3e.js" },
      { revision: null, url: "/_next/static/chunks/5363-bc7ba4d37283071b.js" },
      { revision: null, url: "/_next/static/chunks/5401-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/5441-c1866422803fadaf.js" },
      { revision: null, url: "/_next/static/chunks/5449-86f6cf59be38e960.js" },
      {
        revision: null,
        url: "/_next/static/chunks/54a60aa6-0a694677f4593804.js",
      },
      { revision: null, url: "/_next/static/chunks/5586-217b3c33b3f3df3d.js" },
      { revision: null, url: "/_next/static/chunks/5667-a576b334da33540e.js" },
      { revision: null, url: "/_next/static/chunks/5687-b357a4a84df04f66.js" },
      { revision: null, url: "/_next/static/chunks/5877-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/5902.c1713704cf9902c6.js" },
      { revision: null, url: "/_next/static/chunks/5917-e84aee8fbb12cd1e.js" },
      { revision: null, url: "/_next/static/chunks/5921-350d478088651048.js" },
      { revision: null, url: "/_next/static/chunks/5945-5505378159912356.js" },
      { revision: null, url: "/_next/static/chunks/596-0aec0965cca04a09.js" },
      { revision: null, url: "/_next/static/chunks/6033-3570d5192459e56e.js" },
      { revision: null, url: "/_next/static/chunks/6059-528d44af8823e825.js" },
      { revision: null, url: "/_next/static/chunks/6145-f6e8161678a8e2a2.js" },
      { revision: null, url: "/_next/static/chunks/6385-882fe545f6d5c276.js" },
      { revision: null, url: "/_next/static/chunks/639-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/642-7935f4251152af1f.js" },
      { revision: null, url: "/_next/static/chunks/6458-f23f9cbb89addc06.js" },
      { revision: null, url: "/_next/static/chunks/6592-5d534eed9355b122.js" },
      { revision: null, url: "/_next/static/chunks/6625-b27898aaee2ceac5.js" },
      { revision: null, url: "/_next/static/chunks/6699-9fea68cb4858666a.js" },
      { revision: null, url: "/_next/static/chunks/7048-8e99fa9cf5048ead.js" },
      { revision: null, url: "/_next/static/chunks/7073-b33a9acf87415240.js" },
      {
        revision: null,
        url: "/_next/static/chunks/70e0d97a-337966195abe6fe0.js",
      },
      { revision: null, url: "/_next/static/chunks/7325-cd402ac729d85d39.js" },
      { revision: null, url: "/_next/static/chunks/7372-94d21c8cf6e3d7d7.js" },
      { revision: null, url: "/_next/static/chunks/7391-b34722dbff8505e6.js" },
      { revision: null, url: "/_next/static/chunks/7393-1c9e7d616f821bae.js" },
      { revision: null, url: "/_next/static/chunks/763-70466c6da2b6b695.js" },
      { revision: null, url: "/_next/static/chunks/7641-f8d77190465ecc29.js" },
      { revision: null, url: "/_next/static/chunks/7681-e07aecb02afebabc.js" },
      { revision: null, url: "/_next/static/chunks/7782-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/8107-9b8d4b137f0af366.js" },
      { revision: null, url: "/_next/static/chunks/8180-80491285c151ecee.js" },
      { revision: null, url: "/_next/static/chunks/8258-5569059179bb7f94.js" },
      { revision: null, url: "/_next/static/chunks/8335-c3bc061310bf491b.js" },
      { revision: null, url: "/_next/static/chunks/8362-a08e54982cd9e8e9.js" },
      { revision: null, url: "/_next/static/chunks/8381-6f373a1afde84e88.js" },
      { revision: null, url: "/_next/static/chunks/8393-bcec67afc3b89678.js" },
      { revision: null, url: "/_next/static/chunks/8401-d415184a82cbc7b2.js" },
      { revision: null, url: "/_next/static/chunks/8409-eddce460300b29d1.js" },
      { revision: null, url: "/_next/static/chunks/8420-c8d565f7daec70bd.js" },
      { revision: null, url: "/_next/static/chunks/8436-06132fe3e0b07043.js" },
      { revision: null, url: "/_next/static/chunks/8454-25f147c1879b3f32.js" },
      { revision: null, url: "/_next/static/chunks/8461-78fbb6cf90e1c8a2.js" },
      { revision: null, url: "/_next/static/chunks/8500-f62a38ff68ab7f42.js" },
      { revision: null, url: "/_next/static/chunks/8552-c59ff9be7e4f94e8.js" },
      { revision: null, url: "/_next/static/chunks/8601-88e00695360ba609.js" },
      { revision: null, url: "/_next/static/chunks/8634.cdfd58357841eff9.js" },
      { revision: null, url: "/_next/static/chunks/8655-478bcc7f9e57c9fb.js" },
      { revision: null, url: "/_next/static/chunks/8830-d375980f6f01e0ed.js" },
      { revision: null, url: "/_next/static/chunks/8960-022a7123a2475dd8.js" },
      { revision: null, url: "/_next/static/chunks/9267-4044d8185d9e6077.js" },
      { revision: null, url: "/_next/static/chunks/9388-25a56305a41a8c9d.js" },
      { revision: null, url: "/_next/static/chunks/9462-c6148d860aa606be.js" },
      { revision: null, url: "/_next/static/chunks/9475-af79928cbc0607d7.js" },
      { revision: null, url: "/_next/static/chunks/9539-3ec03f50a5eba4a0.js" },
      { revision: null, url: "/_next/static/chunks/9573-1e4aff68bb258c2f.js" },
      { revision: null, url: "/_next/static/chunks/9661-1214e333d8c6526d.js" },
      { revision: null, url: "/_next/static/chunks/9832-b83290fe35efae8d.js" },
      { revision: null, url: "/_next/static/chunks/9901-2328f8dfc5f5779a.js" },
      {
        revision: null,
        url: "/_next/static/chunks/ad2866b8.6c51983a1eb56136.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/forgot-password/page-28772b5380843d5b.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/layout-74d9ad8671b22002.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/login/page-4598a9d1187bfd4b.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/register/page-92cf50b0454187ba.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/reset-password/page-b13de1adf2bfb296.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(auth)/verify-otp/page-abb5c05f1ddecc43.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/all-business/page-f484a5a91a4fb794.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/add-business/page-d51b47ec714fe8b0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/manage-business/add-branch/page-f69231efd55ce762.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/manage-business/edit/page-1d67d85b9fb859a0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/manage-business/page-24f39a572be736c3.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/manage-business/view/page-c30d55e2ac26c744.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/category/page-57feac51cd8f1cba.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/currency/page-b64e2a9d844c59c0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/industry/page-bd29dcf9c0f3ed46.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/license/page-e7c6035612693779.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/registration-type/page-82bbe5511a98bda0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/business-setup/masters/subcategory/page-8b220bb10719372f.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/copyright/page-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/%5Bid%5D/customer-dashboard/page-6e64c638f5f5d153.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/%5Bid%5D/edit/page-4e3d551ecddf8991.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/%5Bid%5D/ledger/page-a3e35e29fa4edd5a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/%5Bid%5D/purchases/page-88739091f81946ba.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/%5Bid%5D/statement/page-80ad8ce36f8d9a71.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/add/page-1a51ed4a3d2dbbe2.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/all-customers/page-7577c7948c437eca.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/customers/page-d7294ab906abcd86.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/dashboard/page-38883c1769a16749.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/page-f6677a8ea1d16553.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/stock-adjustment/%5Bid%5D/page-2245a4d27706726a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/stock-adjustment/create/page-6cfafc89e1853565.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/stock-adjustment/page-ed3545776a79363a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/stock-overview/%5Bid%5D/page-4e31befe6d3b4aef.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/inventory/stock-overview/page-74a13455d0766080.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/%5Bid%5D/edit/page-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/%5Bid%5D/page-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/brands/%5Bid%5D/edit/page-682eee55c85d1c31.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/brands/%5Bid%5D/page-62949c5557ea4360.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/brands/create/page-6f7d80205753299d.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/brands/page-860819cd14a6d124.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/category-master/%5Bid%5D/edit/page-e61f53ef1d88152a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/category-master/%5Bid%5D/page-1488d9cf1b300707.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/category-master/create/page-a7582e798f525fea.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/category-master/page-e3bec04fef123c09.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/create/page-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/hsn-sac-master/page-00dc2ae74225cb33.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/page-1f31e7060f36ce54.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/product-variant/%5BproductId%5D/edit/page-3e05c0bf0b30857c.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/product-variant/create/page-260b6cde31fa84a9.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/product-variant/page-34b235d73fb13856.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/products/%5Bid%5D/edit/page-cc3fae1a2ce61575.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/products/%5Bid%5D/page-7424421b8d6c10c4.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/products/create/page-cc3fae1a2ce61575.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/products/page-b2f74658d392df2e.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/services/%5Bid%5D/edit/page-ec8d2e5476eccde0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/services/%5Bid%5D/page-0ab20625fe0efe55.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/services/create/page-36ea1a1ffc2bfcad.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/services/page-7870bbb5bcc8f803.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/sub-category/%5Bid%5D/edit/page-caf723e2e71ec198.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/sub-category/%5Bid%5D/page-1e01ab1408958a41.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/sub-category/create/page-caf723e2e71ec198.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/sub-category/page-9c0f8664a4b9303a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/tax-master/%5Bid%5D/edit/page-d5fd027213bc5a39.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/tax-master/%5Bid%5D/page-90ec493f619f4792.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/tax-master/create/page-7ab8ad6182b03e45.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/tax-master/page-d058df37bb2c0514.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/units/%5Bid%5D/edit/page-962da89054a9769a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/units/%5Bid%5D/page-e4d677fffe91891c.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/units/create/page-9815ee56e8503de5.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/units/page-daeed445154ff560.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-type/%5Bid%5D/edit/page-951a01d870f83f31.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-type/%5Bid%5D/page-a19dabc461f8cab5.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-type/create/page-f4e44906601c190f.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-type/page-ea59ffd7162447d0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-value/%5Bid%5D/edit/page-2a35d78e7e40bf7d.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-value/%5Bid%5D/page-8bbdfacab29a2bc9.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-value/create/page-e4a490cca71959c2.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/items/variant-value/page-82908513195279bc.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/layout-245a6a5445e4bfc5.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/masters/apiManagement/page-ce52521d344fa6e0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/masters/countryState/page-24f9bfec2013c8ee.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/masters/featureManagement/page-1dbc4bdcc2ffb5d8.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/masters/muduleAndSubmodule/page-bfb4e663bb74f490.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/masters/roleManagement/page-893c0f116f01cf41.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/profile/page-98cdd9b8ba0939ef.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/grn/create/page-9f274b1bb84f59a1.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/grn/edit/page-62d11f2532567279.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/grn/page-b8a9024899d504bf.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/grn/view/page-9fd36ae21df579d0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/manage-bills/page-e0df253dc7fa5027.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-entry/page-d9cd8c39481921f0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-orders/create/page-8f583550b6d470b2.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-orders/edit/page-cf8c521a4dde7660.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-orders/page-0c9e1adfeb5d4a63.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-orders/view/page-fef033e6e2831f58.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/%5Bid%5D/edit/page-56674062863452aa.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/%5Bid%5D/page-085cdbd74cce4a64.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/create/page-5abbf7ea29cad944.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/page-4b850da836efa2df.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/view/edit/page-1720a198db457df6.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/purchase-requests/view/page-fb1333a23f6f6d1d.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/rack-allocation/page-672903f66031c5b0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/rfqs/create/page-48e354e64208365a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/rfqs/page-ff9c3628da97f127.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/purchase/rfqs/view/page-eec590167fcb7bfe.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/reports/%5Bid%5D/preview/page-1447609f044aacb4.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/reports/report-master/page-448f09772c9c232d.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/role-access/page-32664f8cd029d915.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/credit-notes/%5Bid%5D/page-c2d66d1fef55518a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/credit-notes/create/page-30361de0bdb35801.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/credit-notes/page-e63f3a0784397531.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/delivery-challans/%5Bid%5D/edit/page-8db6a1fc0b90ce07.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/delivery-challans/%5Bid%5D/page-a824c53ed5fdb897.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/delivery-challans/create/page-a757e005968ad2db.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/delivery-challans/page-40c955f739f654b7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/invoices/%5Bid%5D/edit/page-9fef431c01b391b0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/invoices/%5Bid%5D/page-49fa6ab6a1398ff8.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/invoices/create/page-55f0e677ff22048f.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/invoices/page-ebad0e41d71db54a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/overview/page-716bc794df700a73.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/payment-receipts/%5Bid%5D/page-0628527189651e9a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/payment-receipts/create/page-fe6a5acb3680c467.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/payment-receipts/page-1e9b045574379c71.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/quotations/%5Bid%5D/edit/page-cfe1c168b4c3abfa.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/quotations/%5Bid%5D/page-81101ed910e88a9b.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/quotations/create/page-f60d587ec86fa3e1.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/sales/quotations/page-eb6792f5b2679b52.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/users/page-0a559c778511f781.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/%5BvendorId%5D/edit/page-857368afeebf99e9.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/%5BvendorId%5D/page-e112deed8611dc9b.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/create/page-964ba60636c2f535.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/masters/document-types/page-3a224dbb58e82da1.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/masters/vendor-categories/page-b98c1c3fa1d5cb53.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/vendors/page-894f19f505d91c7f.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/page-e3eb8dceb8c0ee59.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/bin/create/page-08d48c36db3724c8.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/bin/page-70bea63adc540b30.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/page-ddac93c83ffd493b.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/rack/create/page-3954784232cebcb9.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/rack/page-6283397ab3330c83.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/rack/view/%5Bid%5D/page-29e92e2782a6572f.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/shelf/create/page-674f5b528b42bd7a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/shelf/page-5cb3eca2c50466e0.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/(dashboard)/warehouse/rack-manage/shelf/view/%5Bid%5D/page-6ccd030f84c86ba3.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/_global-error/page-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/_not-found/page-d4bcf5ae606fdd7c.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/layout-e2066891ee71a76e.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/manifest.webmanifest/route-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/app/page-7a6675aa83c02f27.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/bc98253f.13510ffda6747530.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/e2ce8796.6ab515820895c3a5.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/framework-711ef29bc66f648c.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/main-app-98cc71485b205d93.js",
      },
      { revision: null, url: "/_next/static/chunks/main-f6fdf4ce98ea9d72.js" },
      {
        revision: null,
        url: "/_next/static/chunks/next/dist/client/components/builtin/app-error-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/next/dist/client/components/builtin/forbidden-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/next/dist/client/components/builtin/global-error-7cd82b4435da990c.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/next/dist/client/components/builtin/not-found-1468fc883b2403d7.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/next/dist/client/components/builtin/unauthorized-1468fc883b2403d7.js",
      },
      {
        revision: "846118c33b2c0e922d7b3a7676f81f6f",
        url: "/_next/static/chunks/polyfills-42372ed130431b0a.js",
      },
      {
        revision: null,
        url: "/_next/static/chunks/webpack-ca09d2baec068834.js",
      },
      { revision: null, url: "/_next/static/css/21f9c3ed7dd2abb0.css" },
      { revision: null, url: "/_next/static/css/5fc5997ed4b55d0c.css" },
      { revision: null, url: "/_next/static/css/b231cd6627fceb03.css" },
      {
        revision: "f4634c3bc1fa7cb53247e1f2872adb5a",
        url: "/_next/static/media/22a5144ee8d83bca-s.p.woff2",
      },
      {
        revision: "9a45f5a5937490fac6d4f5043a36c125",
        url: "/_next/static/media/9766a7e9e2e0ad5a-s.woff2",
      },
      {
        revision: "f6bb317583164b1a3a7ed2750fba1936",
        url: "/_next/static/media/9b01607e2f794050-s.p.woff2",
      },
      {
        revision: "5d2497aa24a9cea01ecf98527f8573d8",
        url: "/_next/static/media/a5ded5fed781d3c1-s.woff2",
      },
      {
        revision: "49215a3bccaeb5d483f4cf8fceb24776",
        url: "/_next/static/media/aa016aab0e6d1295-s.woff2",
      },
      {
        revision: "dea7cff2e11a000dc4e0e913992f9c21",
        url: "/_next/static/media/b66cf8e69499582a-s.woff2",
      },
      {
        revision: "95559bc237c8bb627ac6aadc4326409e",
        url: "/_next/static/media/f28ff2d15b1e9bd8-s.woff2",
      },
      {
        revision: "f4a75186954722ca80df35984adf581d",
        url: "/_next/static/media/f639721981034f88-s.woff2",
      },
      {
        revision: "2f3153d82644054ab57036401ab094b3",
        url: "/icons\\apple-touch-icon.png",
      },
      {
        revision: "d8b6aa0f0dddab0fc4fe61cc84b179b0",
        url: "/icons\\icon-192.png",
      },
      {
        revision: "a3cda49f550ba5fac52acfbdc0893574",
        url: "/icons\\icon-512.png",
      },
      {
        revision: "cada2bd88e518ded7d2a983d0442c696",
        url: "/icons\\icon-maskable-192.png",
      },
      {
        revision: "c5a9e301ee52097a719d9e2ca40833c9",
        url: "/icons\\icon-maskable-512.png",
      },
      {
        revision: "8ed66d8ec655e0b471ed1516aca9f38e",
        url: "/images\\auth\\biz-ban-1.svg",
      },
    ],
    skipWaiting: !1,
    clientsClaim: !0,
    navigationPreload: !0,
    runtimeCaching: eS,
  }).addEventListeners(),
    self.addEventListener("message", (e) => {
      e.data?.type === "SKIP_WAITING" && self.skipWaiting();
    }));
})();
