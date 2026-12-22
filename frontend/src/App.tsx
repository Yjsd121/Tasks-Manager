import "./App.css";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { UserProvider } from "./context/usercontext.tsx";
import { AppRouter } from "./Router/Router.tsx";

export function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <AppRouter />
      </UserProvider>
    </ThemeProvider>
  );
}
