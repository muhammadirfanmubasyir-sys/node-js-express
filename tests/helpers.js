/**
 * Waits for a mock function to be called, polling at intervals.
 * This is necessary because asyncHandler-wrapped controllers fire off
 * promises without returning them, so we can't simply await the call.
 */
const waitFor = (mockFn, { timeout = 5000, interval = 5 } = {}) => {
  return new Promise((resolve, reject) => {
    if (mockFn.mock.calls.length > 0) {
      return resolve();
    }
    const start = Date.now();
    const timer = setInterval(() => {
      if (mockFn.mock.calls.length > 0) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - start > timeout) {
        clearInterval(timer);
        reject(new Error(`waitFor timed out after ${timeout}ms`));
      }
    }, interval);
  });
};

/**
 * Waits until either res.json or next has been called.
 */
const waitForResponse = (res, next, { timeout = 5000 } = {}) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(() => {
      if (res.json.mock.calls.length > 0 || next.mock.calls.length > 0) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - start > timeout) {
        clearInterval(timer);
        reject(new Error(`waitForResponse timed out after ${timeout}ms`));
      }
    }, 5);
  });
};

module.exports = { waitFor, waitForResponse };
