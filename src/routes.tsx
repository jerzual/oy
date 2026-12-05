import { lazy, Suspense } from "react";
import { Routes as RouterRoutes, Route, Outlet } from "react-router";

import { Page } from "./components/Page";
import { LobbyScreen } from "./containers/LobbyScreen";
import { CreditsScreen } from "./containers/CreditsScreen";
import { HomeScreen } from "./containers/HomeScreen";
import { OptionsScreen } from "./containers/OptionsScreen";
import { JoinScreen } from "./containers/JoinScreen";

// three.js + react-three-fiber are only downloaded when entering a game
const GameScreen = lazy(() =>
	import("./containers/GameScreen").then((module) => ({ default: module.GameScreen })),
);

export const Routes = () => (
	<RouterRoutes>
		{/* menu screens, in the centered panel */}
		<Route
			element={
				<Page>
					<Outlet />
				</Page>
			}
		>
			<Route path="/" element={<HomeScreen />} />
			<Route path="/join" element={<JoinScreen />} />
			<Route path="/lobby" element={<LobbyScreen />} />
			<Route path="/options" element={<OptionsScreen />} />
			<Route path="/credits" element={<CreditsScreen />} />
		</Route>
		{/* game screens, fullscreen */}
		<Route
			element={
				<Suspense fallback={null}>
					<Outlet />
				</Suspense>
			}
		>
			<Route path="/world/:seed" element={<GameScreen />} />
			<Route path="/world/:worldSeed/level/:levelSeed" element={<GameScreen />} />
		</Route>
	</RouterRoutes>
);
