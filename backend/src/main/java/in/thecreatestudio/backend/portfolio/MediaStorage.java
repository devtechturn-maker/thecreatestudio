package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.common.ApiException;
import in.thecreatestudio.backend.config.AppProperties;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

/**
 * Stores uploaded portfolio images on disk (app.uploads-dir). Only JPEG, PNG and WebP are
 * accepted, checked by their first bytes rather than the file name. Files get random names,
 * so a stored name can never point outside the folder.
 */
@Component
class MediaStorage {

    static final String PREFIX = "upload:";
    static final long MAX_BYTES = 1_900_000; // below the 2 MB nginx / multipart limit
    private static final Pattern SAFE_NAME = Pattern.compile("^[0-9a-f-]{36}\\.(jpg|png|webp)$");
    static final Map<String, String> TYPES = Map.of("jpg", "image/jpeg", "png", "image/png", "webp", "image/webp");

    private static final Logger log = LoggerFactory.getLogger(MediaStorage.class);
    private final Path dir;

    MediaStorage(AppProperties props) {
        String configured = props.uploadsDir();
        this.dir = Path.of(configured == null || configured.isBlank() ? "uploads" : configured).toAbsolutePath().normalize();
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create uploads folder " + dir, e);
        }
        log.info("Portfolio uploads folder: {}", dir);
    }

    /** Saves the image and returns its src value ("upload:&lt;name&gt;"). */
    String save(MultipartFile file) {
        if (file == null || file.isEmpty()) throw ApiException.badRequest("Please choose an image.");
        if (file.getSize() > MAX_BYTES) throw ApiException.badRequest("Image is too large (max 1.9 MB).");
        try {
            byte[] bytes = file.getBytes();
            String ext = sniff(bytes).orElseThrow(() -> ApiException.badRequest("Only JPG, PNG or WebP images are allowed."));
            String name = UUID.randomUUID() + "." + ext;
            Files.write(dir.resolve(name), bytes);
            return PREFIX + name;
        } catch (IOException e) {
            throw new UncheckedIOException("Could not save image", e);
        }
    }

    /** Deletes an uploaded file; images shipped with the website ("assets/...") are left alone. */
    void deleteQuietly(String src) {
        if (src == null || !src.startsWith(PREFIX)) return;
        String name = src.substring(PREFIX.length());
        if (!SAFE_NAME.matcher(name).matches()) return;
        try {
            Files.deleteIfExists(dir.resolve(name));
        } catch (IOException e) {
            log.warn("Could not delete {}: {}", name, e.getMessage());
        }
    }

    /** Resolves a public file name to a path, or empty if the name is not one we issued. */
    Optional<Path> find(String name) {
        if (name == null || !SAFE_NAME.matcher(name).matches()) return Optional.empty();
        Path p = dir.resolve(name).normalize();
        return p.startsWith(dir) && Files.isRegularFile(p) ? Optional.of(p) : Optional.empty();
    }

    /** Turns a stored src into a URL the website can use. */
    static String publicUrl(String src) {
        if (src == null) return null;
        return src.startsWith(PREFIX) ? "/api/public/portfolio/media/" + src.substring(PREFIX.length()) : src;
    }

    private static Optional<String> sniff(byte[] b) {
        if (b.length > 3 && (b[0] & 0xff) == 0xFF && (b[1] & 0xff) == 0xD8 && (b[2] & 0xff) == 0xFF) return Optional.of("jpg");
        if (b.length > 8 && (b[0] & 0xff) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return Optional.of("png");
        if (b.length > 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return Optional.of("webp");
        }
        return Optional.empty();
    }
}
