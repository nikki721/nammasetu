import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class NammaSetuTest {
    private static final Path BUILD = Path.of("tests/junit/build");
    private static final Path SERVER_LOG = BUILD.resolve("preview.log");
    private static final Pattern ADDRESS = Pattern.compile("http://127\\.0\\.0\\.1:\\d+");
    private static Process server;
    private static String baseUrl;

    @BeforeAll
    static void startPreview() throws Exception {
        Files.createDirectories(BUILD);
        server = new ProcessBuilder("node", "node_modules/vite/bin/vite.js", "preview",
                "--host", "127.0.0.1", "--port", "0", "--strictPort")
                .redirectErrorStream(true).redirectOutput(SERVER_LOG.toFile()).start();
        long deadline = System.nanoTime() + Duration.ofSeconds(15).toNanos();
        while (server.isAlive() && System.nanoTime() < deadline) {
            var address = ADDRESS.matcher(Files.readString(SERVER_LOG));
            if (address.find()) {
                baseUrl = address.group();
                return;
            }
            Thread.sleep(100);
        }
        fail("Vite preview did not start:\n" + Files.readString(SERVER_LOG));
    }

    @AfterAll
    static void stopPreview() throws InterruptedException {
        if (server != null) {
            server.destroy();
            if (!server.waitFor(5, TimeUnit.SECONDS)) server.destroyForcibly();
        }
    }

    @ParameterizedTest(name = "{0}px in English and Kannada")
    @ValueSource(ints = {320, 390, 768, 1024, 1440})
    @DisplayName("Application routes and responsive layout")
    void routes(int width) throws Exception {
        run("application.mjs", "routes", Integer.toString(width));
    }

    @Test
    @DisplayName("Citizen reporting, photo persistence, notifications and admin review")
    void reportWorkflow() throws Exception {
        run("application.mjs", "workflow");
    }

    @Test
    @DisplayName("Role isolation, community participation and worker tasks")
    void rolesAndCommunity() throws Exception {
        run("roles.mjs", "community");
    }

    @Test
    @DisplayName("Nine-chapter demo playback, narration controls and language switching")
    void demoPlayback() throws Exception {
        run("demo.mjs", "playback");
    }

    @ParameterizedTest(name = "{0}px in English and Kannada")
    @ValueSource(ints = {320, 390, 768, 1440})
    @DisplayName("Demo chapter layout, media and unavailable-voice fallback")
    void demoLayout(int width) throws Exception {
        run("demo.mjs", "layout", Integer.toString(width));
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"validation", "images", "analysis", "timeline"})
    @DisplayName("TypeScript domain rules")
    void domainRules(String scenario) throws Exception {
        run("domain.ts", scenario);
    }

    private static void run(String script, String... args) throws Exception {
        List<String> command = new ArrayList<>(List.of("node"));
        if (script.endsWith(".ts")) command.addAll(List.of("--import", "tsx"));
        command.add("tests/junit/checks/" + script);
        command.addAll(List.of(args));

        Path log = BUILD.resolve(script + "-" + String.join("-", args) + ".log");
        var processBuilder = new ProcessBuilder(command);
        processBuilder.environment().put("TEST_BASE_URL", baseUrl);
        Process process = processBuilder.redirectErrorStream(true).redirectOutput(log.toFile()).start();
        try {
            if (!process.waitFor(90, TimeUnit.SECONDS)) {
                fail("Test timed out. See " + log + "\n" + Files.readString(log));
            }
            assertEquals(0, process.exitValue(), () -> readLog(log));
        } finally {
            if (process.isAlive()) {
                process.descendants().forEach(ProcessHandle::destroyForcibly);
                process.destroyForcibly();
            }
        }
    }

    private static String readLog(Path log) {
        try {
            return log + "\n" + Files.readString(log);
        } catch (IOException e) {
            return "Cannot read " + log + ": " + e.getMessage();
        }
    }
}
