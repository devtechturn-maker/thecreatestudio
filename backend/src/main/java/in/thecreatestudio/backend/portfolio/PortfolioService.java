package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.common.ApiException;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ClientRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ClientView;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ItemRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ItemView;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.PortfolioView;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ProjectRequest;
import in.thecreatestudio.backend.portfolio.PortfolioDtos.ProjectView;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Client;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Image;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Item;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Kind;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
class PortfolioService {

    static final int MAX_CAROUSEL_SLIDES = 20;

    private final PortfolioClientRepository clients;
    private final PortfolioItemRepository items;
    private final PortfolioImageRepository images;
    private final PortfolioProjectRepository projects;
    private final MediaStorage storage;

    PortfolioService(PortfolioClientRepository clients, PortfolioItemRepository items, PortfolioImageRepository images,
                     PortfolioProjectRepository projects, MediaStorage storage) {
        this.clients = clients;
        this.items = items;
        this.images = images;
        this.projects = projects;
        this.storage = storage;
    }

    /** Everything, for the admin page (includes items that have no image yet). */
    @Transactional(readOnly = true)
    PortfolioView adminView() {
        return view(i -> true);
    }

    /** What visitors see: only items with at least one image. */
    @Transactional(readOnly = true)
    PortfolioView publicView() {
        return view(i -> !i.getImages().isEmpty());
    }

    private PortfolioView view(Predicate<Item> include) {
        List<Item> all = items.findAllWithImages().stream().filter(include).toList();
        List<ClientView> clientViews = new ArrayList<>();
        for (Client c : clients.findAllByOrderBySortOrderAscNameAsc()) {
            List<ItemView> posts = all.stream().filter(i -> belongs(i, c, Kind.POST)).map(ItemView::of).toList();
            List<ItemView> carousels = all.stream().filter(i -> belongs(i, c, Kind.CAROUSEL)).map(ItemView::of).toList();
            clientViews.add(ClientView.of(c, posts, carousels));
        }
        List<ItemView> designs = all.stream().filter(i -> i.getKind() == Kind.DESIGN).map(ItemView::of).toList();
        return new PortfolioView(clientViews, designs);
    }

    private static boolean belongs(Item i, Client c, Kind kind) {
        return i.getKind() == kind && i.getClient() != null && i.getClient().getId().equals(c.getId());
    }

    // ------------------------------------------------------------------ clients

    @Transactional
    UUID createClient(ClientRequest r) {
        Client c = new Client(r.name().trim(), blankToNull(r.handle()), blankToNull(r.instagramUrl()), clients.maxSortOrder() + 1);
        return clients.save(c).getId();
    }

    @Transactional
    void updateClient(UUID id, ClientRequest r) {
        client(id).update(r.name().trim(), blankToNull(r.handle()), blankToNull(r.instagramUrl()));
    }

    @Transactional
    void setClientLogo(UUID id, MultipartFile file) {
        Client c = client(id);
        String old = c.getLogoSrc();
        c.setLogoSrc(saveAfterRollbackCleanup(file));
        afterCommit(() -> storage.deleteQuietly(old));
    }

    @Transactional
    void deleteClient(UUID id) {
        Client c = client(id);
        List<String> files = new ArrayList<>();
        files.add(c.getLogoSrc());
        for (Item i : items.findByClientId(id)) {
            i.getImages().forEach(img -> files.add(img.getSrc()));
            items.delete(i);
        }
        clients.delete(c);
        afterCommit(() -> files.forEach(storage::deleteQuietly));
    }

    // ------------------------------------------------------------------ items and images

    @Transactional
    UUID createItem(ItemRequest r) {
        Client client = null;
        if (r.kind() == Kind.DESIGN) {
            if (r.clientId() != null) throw ApiException.badRequest("A one-time design does not belong to a client.");
        } else {
            if (r.clientId() == null) throw ApiException.badRequest("Choose which client this belongs to.");
            client = client(r.clientId());
        }
        boolean design = r.kind() == Kind.DESIGN;
        Item item = new Item(client, r.kind(), r.title().trim(),
                design ? blankToNull(r.designClient()) : null, design ? blankToNull(r.designType()) : null,
                design && Boolean.TRUE.equals(r.showWhole()), design && Boolean.TRUE.equals(r.wide()));
        return items.save(item).getId();
    }

    @Transactional
    void deleteItem(UUID id) {
        Item item = item(id);
        List<String> files = item.getImages().stream().map(Image::getSrc).toList();
        items.delete(item);
        afterCommit(() -> files.forEach(storage::deleteQuietly));
    }

    @Transactional
    UUID addImage(UUID itemId, MultipartFile file, String caption) {
        Item item = item(itemId);
        int count = item.getImages().size();
        if (item.getKind() != Kind.CAROUSEL && count >= 1) throw ApiException.badRequest("This post already has its image. Delete it to add another.");
        if (count >= MAX_CAROUSEL_SLIDES) throw ApiException.badRequest("A carousel can have up to " + MAX_CAROUSEL_SLIDES + " slides.");
        String text = caption == null || caption.isBlank() ? item.getTitle() : caption.trim();
        if (text.length() > 300) throw ApiException.badRequest("Caption is too long (max 300 characters).");
        Image image = new Image(item, count, saveAfterRollbackCleanup(file), text);
        item.getImages().add(image); // saved through the item (cascade), never twice
        return image.getId();
    }

    @Transactional
    void deleteImage(UUID id) {
        Image image = images.findById(id).orElseThrow(() -> ApiException.notFound("Image"));
        Item item = image.getItem();
        item.getImages().remove(image);
        for (int p = 0; p < item.getImages().size(); p++) item.getImages().get(p).setPosition(p);
        String src = image.getSrc();
        afterCommit(() -> storage.deleteQuietly(src));
    }

    // ------------------------------------------------------------------ websites and apps (Our Work page)

    /** In display order. Visitors only see projects that have their screenshot. */
    @Transactional(readOnly = true)
    List<ProjectView> projects(boolean includeWithoutImage) {
        return projects.findAllWithImages().stream()
                .filter(p -> includeWithoutImage || p.getImageSrc() != null)
                .map(ProjectView::of).toList();
    }

    @Transactional
    UUID createProject(ProjectRequest r) {
        PortfolioProject p = PortfolioProject.create();
        apply(p, r);
        return projects.save(p).getId();
    }

    @Transactional
    void updateProject(UUID id, ProjectRequest r) {
        apply(project(id), r);
    }

    @Transactional
    void setProjectImage(UUID id, MultipartFile file) {
        PortfolioProject p = project(id);
        String old = p.getImageSrc();
        p.setImageSrc(saveAfterRollbackCleanup(file));
        // The new picture takes the place of the posts on the card.
        List<String> files = removeImages(p, PortfolioProject.ImageKind.CARD);
        files.add(old);
        afterCommit(() -> files.forEach(storage::deleteQuietly));
    }

    @Transactional
    void deleteProject(UUID id) {
        PortfolioProject p = project(id);
        List<String> files = new ArrayList<>(p.getImages().stream().map(PortfolioProject.ProjectImage::getSrc).toList());
        files.add(p.getImageSrc());
        projects.delete(p);
        afterCommit(() -> files.forEach(storage::deleteQuietly));
    }

    private static List<String> removeImages(PortfolioProject p, PortfolioProject.ImageKind kind) {
        List<PortfolioProject.ProjectImage> gone = p.getImages().stream().filter(i -> i.getKind() == kind).toList();
        p.getImages().removeAll(gone);
        return new ArrayList<>(gone.stream().map(PortfolioProject.ProjectImage::getSrc).toList());
    }

    private static void apply(PortfolioProject p, ProjectRequest r) {
        p.update(r.name().trim(), r.categories().stream().distinct().collect(Collectors.joining(",")), blankToNull(r.websiteUrl()), r.summary().trim(),
                blankToNull(r.details()), blankToNull(r.technologies()), Boolean.TRUE.equals(r.featured()),
                Boolean.TRUE.equals(r.showWhole()), !Boolean.FALSE.equals(r.openWebsite()));
    }

    // ------------------------------------------------------------------ helpers

    private PortfolioProject project(UUID id) {
        return projects.findById(id).orElseThrow(() -> ApiException.notFound("Project"));
    }


    private Client client(UUID id) {
        return clients.findById(id).orElseThrow(() -> ApiException.notFound("Client"));
    }

    private Item item(UUID id) {
        return items.findById(id).orElseThrow(() -> ApiException.notFound("Item"));
    }

    /** Saves the file now, and removes it again if the database change is rolled back. */
    private String saveAfterRollbackCleanup(MultipartFile file) {
        String src = storage.save(file);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int status) {
                    if (status != STATUS_COMMITTED) storage.deleteQuietly(src);
                }
            });
        }
        return src;
    }

    /** Files are only deleted once the database change has really happened. */
    private static void afterCommit(Runnable r) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                r.run();
            }
        });
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
