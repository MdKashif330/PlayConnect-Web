import React, { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

let nextId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = "info", timeout = 4000) => {
      nextId += 1;
      const id = nextId;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (timeout) setTimeout(() => dismiss(id), timeout);
      return id;
    },
    [dismiss],
  );

  const toast = {
    success: (m) => notify(m, "success"),
    error: (m) => notify(m, "error", 6000),
    info: (m) => notify(m, "info"),
    warning: (m) => notify(m, "warning"),
  };

  return (
    <ToastContext.Provider value={{ toasts, notify, dismiss, toast }}>
      {children}
    </ToastContext.Provider>
  );
};
