import { Routes } from "./routes";
import { useSettingsSync } from "./stores";

export const App = () => {
	useSettingsSync();
	return <Routes />;
};
