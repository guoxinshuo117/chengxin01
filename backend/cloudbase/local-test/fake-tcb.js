// 用假的 @cloudbase/node-sdk 加载云函数，让它可以在本地跑（不连腾讯云）。
// 假数据库就是一个内存数组，进程退出即清空。
const path = require('path');
const Module = require('module');

const store = [];

const fakeDb = {
  collection() {
    return {
      where(query) {
        return {
          limit() {
            return {
              async get() {
                return { data: store.filter(d => d.recordId === query.recordId) };
              }
            };
          }
        };
      },
      async add(doc) {
        store.push(doc);
        return { id: 'local-' + store.length };
      }
    };
  }
};

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === '@cloudbase/node-sdk') return 'FAKE_TCB';
  return originalResolve.call(this, request, ...rest);
};

require.cache['FAKE_TCB'] = {
  id: 'FAKE_TCB',
  filename: 'FAKE_TCB',
  loaded: true,
  exports: {
    SYMBOL_CURRENT_ENV: Symbol('local-env'),
    init: () => ({ database: () => fakeDb })
  }
};

const fn = require(path.resolve(__dirname, '../jiexian-collect/index.js'));

module.exports = { fn, store };
