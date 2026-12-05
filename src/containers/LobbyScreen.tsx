import { useState, useEffect, type FC } from "react";
import { getStateCallbacks } from "@colyseus/sdk";

import { Link } from "react-router";

import { getRoom } from "../services/colyseus";
import { css } from "../../styled-system/css";
import { button } from "../../styled-system/recipes";

interface PlayerInfo {
	sessionId: string;
	name: string;
}

export const LobbyScreen: FC = () => {
	const [players, setPlayers] = useState<PlayerInfo[]>([]);
	const room = getRoom();

	useEffect(() => {
		if (!room) return;

		const updatePlayers = () => {
			const list: PlayerInfo[] = [];
			// state may not be synced yet when the lobby first renders
			room.state.players?.forEach((player: any, key: string) => {
				list.push({ sessionId: key, name: player.name });
			});
			setPlayers(list);
		};

		const $ = getStateCallbacks(room);
		const unsubscribeAdd = $(room.state).players.onAdd(updatePlayers);
		const unsubscribeRemove = $(room.state).players.onRemove(updatePlayers);

		updatePlayers();

		return () => {
			unsubscribeAdd();
			unsubscribeRemove();
		};
	}, [room]);

	if (!room) {
		return <div>Not connected. Please join a game first.</div>;
	}

	return (
		<div className={css({ display: "flex", flexDir: "column", gap: "4" })}>
			<h1>Lobby</h1>
			<p>
				Seed: <strong>{room.state.seed}</strong>
			</p>
			<h2>Players ({players.length})</h2>
			<ul>
				{players.map((p) => (
					<li key={p.sessionId}>{p.name}</li>
				))}
			</ul>
			<Link to={`/world/${room.state.seed}`} className={button({ fullWidth: true })}>
				Start
			</Link>
		</div>
	);
};
