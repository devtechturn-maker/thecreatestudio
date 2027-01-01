package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.portfolio.PortfolioDtos.ClientRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ItemRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.PortfolioView;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ProjectRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ProjectView;
import jakarta.validation.Valid;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Admin-only portfolio management (JWT required, see SecurityConfig). */
@RestController
@RequestMapping("/api/admin/portfolio")
class AdminPortfolioController {

    private final PortfolioService service;

    AdminPortfolioController(PortfolioService service) {
        this.service = service;
    }

    @GetMapping
    PortfolioView all() {
        return service.adminView();
    }

    @PostMapping("/clients")
    Map<String, UUID> createClient(@Valid @RequestBody ClientRequest body) {
        return Map.of("id", service.createClient(body));
    }

    @PutMapping("/clients/{id}")
    ResponseEntity<Void> updateClient(@PathVariable UUID id, @Valid @RequestBody ClientRequest body) {
        service.updateClient(id, body);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(path = "/clients/{id}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<Void> logo(@PathVariable UUID id, @RequestPart("file") MultipartFile file) {
        service.setClientLogo(id, file);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/clients/{id}")
    ResponseEntity<Void> deleteClient(@PathVariable UUID id) {
        service.deleteClient(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/items")
    Map<String, UUID> createItem(@Valid @RequestBody ItemRequest body) {
        return Map.of("id", service.createItem(body));
    }

    @DeleteMapping("/items/{id}")
    ResponseEntity<Void> deleteItem(@PathVariable UUID id) {
        service.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(path = "/items/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    Map<String, UUID> addImage(@PathVariable UUID id, @RequestPart("file") MultipartFile file,
                               @RequestParam(required = false) String caption) {
        return Map.of("id", service.addImage(id, file, caption));
    }

    @DeleteMapping("/images/{id}")
    ResponseEntity<Void> deleteImage(@PathVariable UUID id) {
        service.deleteImage(id);
        return ResponseEntity.noContent().build();
    }

    // Websites and apps on the Our Work page

    @GetMapping("/projects")
    List<ProjectView> projects() {
        return service.projects(true);
    }

    @PostMapping("/projects")
    Map<String, UUID> createProject(@Valid @RequestBody ProjectRequest body) {
        return Map.of("id", service.createProject(body));
    }

    @PutMapping("/projects/{id}")
    ResponseEntity<Void> updateProject(@PathVariable UUID id, @Valid @RequestBody ProjectRequest body) {
        service.updateProject(id, body);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(path = "/projects/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<Void> projectImage(@PathVariable UUID id, @RequestPart("file") MultipartFile file) {
        service.setProjectImage(id, file);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/projects/{id}")
    ResponseEntity<Void> deleteProject(@PathVariable UUID id) {
        service.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}

/** Public portfolio for the website, and the uploaded images themselves. */
@RestController
@RequestMapping("/api/public/portfolio")
class PublicPortfolioController {

    private final PortfolioService service;
    private final MediaStorage storage;

    PublicPortfolioController(PortfolioService service, MediaStorage storage) {
        this.service = service;
        this.storage = storage;
    }

    @GetMapping
    PortfolioView portfolio() {
        return service.publicView();
    }

    @GetMapping("/projects")
    List<ProjectView> projects() {
        return service.projects(false);
    }

    /** File names are random and never reused, so images can be cached for a long time. */
    @GetMapping("/media/{name}")
    ResponseEntity<Resource> media(@PathVariable String name) {
        return storage.find(name)
                .map(p -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(MediaStorage.TYPES.get(extension(p))))
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                        .<Resource>body(new FileSystemResource(p)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private static String extension(Path p) {
        String n = p.getFileName().toString();
        return n.substring(n.lastIndexOf('.') + 1);
    }
}
