let listeners = [];
let isServerDown = false;

// Called by Axios
const setServerDown = (value) => {
  if (isServerDown === value) return;
  isServerDown = value;
  listeners.forEach((listener) => listener(isServerDown));
};

// Called by React
const subscribeToServerStatus = (listener) => {
  listeners.push(listener);
  // immediately sync current state
  listener(isServerDown);
  // unsubscribe function
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
};

export { setServerDown, subscribeToServerStatus };
