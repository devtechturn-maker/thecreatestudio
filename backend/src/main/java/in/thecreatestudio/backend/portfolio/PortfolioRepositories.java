package in.thecreatestudio.backend.portfolio;

import in.thecreatestudio.backend.portfolio.PortfolioEntities.Client;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Image;
import in.thecreatestudio.backend.portfolio.PortfolioEntities.Item;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface PortfolioClientRepository extends JpaRepository<Client, UUID> {
    List<Client> findAllByOrderBySortOrderAscNameAsc();

    @Query("select coalesce(max(c.sortOrder), -1) from PortfolioClient c")
    int maxSortOrder();
}

interface PortfolioItemRepository extends JpaRepository<Item, UUID> {
    /** Newest first; images are loaded with the items. */
    @Query("select distinct i from PortfolioItem i left join fetch i.images order by i.createdAt desc")
    List<Item> findAllWithImages();

    List<Item> findByClientId(UUID clientId);
}

interface PortfolioImageRepository extends JpaRepository<Image, UUID> {}

interface PortfolioProjectRepository extends JpaRepository<PortfolioProject, UUID> {
    @Query("select distinct p from PortfolioProject p left join fetch p.images order by p.sortOrder, p.createdAt desc")
    List<PortfolioProject> findAllWithImages();
}
