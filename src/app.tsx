import { Routes } from "./routes";
import { Page } from "./components/Page";
import { useSettingsSync } from "./stores";

export const App = () => {
	useSettingsSync();
	return (
		<Page>
			<Routes />
		</Page>
	);
};
