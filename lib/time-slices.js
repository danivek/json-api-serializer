require('setimmediate');

// Maximum time (in ms) per event loop turn that all the active calls share to process items
const TIME_SLICE = 1;
// Maximum number of items per time slice, because some runtimes freeze or round the clock
const MAX_ITEMS_PER_SLICE = 500;
let activeCalls = 0;

/**
 * Get the time from a monotonic clock: a change of the system clock has no effect on it.
 * @private
 * @returns {number} time in ms.
 */
const monotonicNow = () => {
  if (typeof performance !== 'undefined') {
    return performance.now();
  }
  // Node.js < 16
  const [seconds, nanoseconds] = process.hrtime();
  return seconds * 1e3 + nanoseconds / 1e6;
};

const nextTurn = () =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

/**
 * Process items without blocking the event loop, with the immediate queue.
 * Items are processed in time slices, because one immediate per item is slow.
 * Each call keeps its own immediates, to preserve its async context (AsyncLocalStorage).
 * @see {@link https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/}
 * @private
 * @param {Array} items items to process.
 * @param {Function} processItem function called with each item.
 * @returns {Promise} resolves when all the items are processed.
 */
const processInTimeSlices = async (items, processItem) => {
  let i = 0;
  activeCalls += 1;

  try {
    do {
      // eslint-disable-next-line no-await-in-loop
      await nextTurn();
      const endTime = monotonicNow() + TIME_SLICE / activeCalls;
      const endIndex = i + MAX_ITEMS_PER_SLICE;

      while (i < items.length && i < endIndex) {
        processItem(items[i]);
        i += 1;
        if (monotonicNow() >= endTime) break;
      }
    } while (i < items.length);
  } finally {
    activeCalls -= 1;
  }
};

module.exports = processInTimeSlices;
