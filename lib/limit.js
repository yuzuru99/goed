export function createLimiter(max) {
  let active = 0;
  const queue = [];
  const next = () => {
    while (active < max && queue.length) {
      const item = queue.shift();
      active += 1;
      item();
    }
  };
  return (task) => new Promise((resolve, reject) => {
    queue.push(() => {
      Promise.resolve().then(task).then(resolve, reject).finally(() => {
        active -= 1;
        next();
      });
    });
    next();
  });
}
