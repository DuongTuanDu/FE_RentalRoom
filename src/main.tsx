import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import App from "./App";
import { persistor, store } from "@/store/store";
import { bootstrapAuth, initAuthSession } from "@/lib/auth-session";
import { Spinner } from "@/components/ui/spinner";

import "./locales/i18n";
import "./index.css";

initAuthSession();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate
        loading={
          <div className="flex min-h-screen items-center justify-center">
            <Spinner className="size-8 text-teal-500" />
          </div>
        }
        persistor={persistor}
        onBeforeLift={bootstrapAuth}
      >
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);
