
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

try {
    const result = await dns.promises.resolveSrv(
        "_mongodb._tcp.cluster0.ff18sro.mongodb.net"
    );

    console.log("DNS SUCCESS:", result);
} catch (error) {
    console.log("DNS ERROR:", error);
}
