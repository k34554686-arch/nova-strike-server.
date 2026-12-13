
import { Room, defineServer, defineRoom } from "colyseus";

class LobbyRoom extends Room {
  onCreate() {
    this.maxClients = 10;
    this.players = new Map();

    this.onMessage("profile", (client, data) => {
      const player = this.players.get(client.sessionId);
      if (!player || !data) return;

      if (typeof data.name === "string") {
        player.name = data.name.trim().slice(0, 16) || "Player";
      }

      if (data.team === "CT" || data.team === "T") {
        player.team = data.team;
      }

      this.sendPlayers();
    });

    this.onMessage("ready", (client, data) => {
      const player = this.players.get(client.sessionId);
      if (!player) return;

      player.ready = Boolean(data?.ready);
      this.sendPlayers();
    });
  }

  onJoin(client) {
    this.players.set(client.sessionId, {
      id: client.sessionId,
      name: "Player",
      team: "CT",
      ready: false
    });

    this.sendPlayers();
    console.log("Player joined:", client.sessionId);
  }

  onLeave(client) {
    this.players.delete(client.sessionId);
    this.sendPlayers();
    console.log("Player left:", client.sessionId);
  }

  sendPlayers() {
    this.broadcast("lobby:update", {
      players: Array.from(this.players.values()),
      count: this.players.size
    });
  }
}

const server = defineServer({
  rooms: {
    nova_lobby: defineRoom(LobbyRoom)
  },
  express: (app) => {
    app.get("/", (req, res) => {
      res.json({
        game: "NOVA STRIKE",
        status: "online"
      });
    });
  }
});

const port = Number(process.env.PORT) || 2567;
server.listen(port);
console.log("NOVA STRIKE server started on port", port);
