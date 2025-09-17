package ai.ravi.yelp.repository;

import ai.ravi.yelp.entity.Business;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BusinessRepository extends JpaRepository<Business, Long> {

    @Query(value = """
        SELECT b.*,
               (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
                cos(radians(b.longitude) - radians(:longitude)) +
                sin(radians(:latitude)) * sin(radians(b.latitude)))) AS distance
        FROM businesses b
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        ORDER BY distance
        """,
        countQuery = """
        SELECT COUNT(*)
        FROM businesses b
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        """,
        nativeQuery = true)
    Page<Business> findBusinessesWithinRadius(
        @Param("latitude") Double latitude,
        @Param("longitude") Double longitude,
        @Param("radiusKm") Double radiusKm,
        Pageable pageable
    );

    @Query(value = """
        SELECT b.*,
               (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
                cos(radians(b.longitude) - radians(:longitude)) +
                sin(radians(:latitude)) * sin(radians(b.latitude)))) AS distance
        FROM businesses b
        JOIN business_categories bc ON b.id = bc.business_id
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND bc.category ILIKE %:category%
        ORDER BY distance
        """,
        countQuery = """
        SELECT COUNT(DISTINCT b.id)
        FROM businesses b
        JOIN business_categories bc ON b.id = bc.business_id
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND bc.category ILIKE %:category%
        """,
        nativeQuery = true)
    Page<Business> findBusinessesWithinRadiusAndCategory(
        @Param("latitude") Double latitude,
        @Param("longitude") Double longitude,
        @Param("radiusKm") Double radiusKm,
        @Param("category") String category,
        Pageable pageable
    );

    @Query(value = """
        SELECT b.*,
               (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
                cos(radians(b.longitude) - radians(:longitude)) +
                sin(radians(:latitude)) * sin(radians(b.latitude)))) AS distance
        FROM businesses b
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND (b.name ILIKE %:keyword% OR b.description ILIKE %:keyword%)
        ORDER BY distance
        """,
        countQuery = """
        SELECT COUNT(*)
        FROM businesses b
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND (b.name ILIKE %:keyword% OR b.description ILIKE %:keyword%)
        """,
        nativeQuery = true)
    Page<Business> findBusinessesWithinRadiusAndKeyword(
        @Param("latitude") Double latitude,
        @Param("longitude") Double longitude,
        @Param("radiusKm") Double radiusKm,
        @Param("keyword") String keyword,
        Pageable pageable
    );

    @Query(value = """
        SELECT b.*,
               (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
                cos(radians(b.longitude) - radians(:longitude)) +
                sin(radians(:latitude)) * sin(radians(b.latitude)))) AS distance
        FROM businesses b
        JOIN business_categories bc ON b.id = bc.business_id
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND bc.category ILIKE %:category%
        AND (b.name ILIKE %:keyword% OR b.description ILIKE %:keyword%)
        ORDER BY distance
        """,
        countQuery = """
        SELECT COUNT(DISTINCT b.id)
        FROM businesses b
        JOIN business_categories bc ON b.id = bc.business_id
        WHERE (6371 * acos(cos(radians(:latitude)) * cos(radians(b.latitude)) *
               cos(radians(b.longitude) - radians(:longitude)) +
               sin(radians(:latitude)) * sin(radians(b.latitude)))) <= :radiusKm
        AND bc.category ILIKE %:category%
        AND (b.name ILIKE %:keyword% OR b.description ILIKE %:keyword%)
        """,
        nativeQuery = true)
    Page<Business> findBusinessesWithinRadiusCategoryAndKeyword(
        @Param("latitude") Double latitude,
        @Param("longitude") Double longitude,
        @Param("radiusKm") Double radiusKm,
        @Param("category") String category,
        @Param("keyword") String keyword,
        Pageable pageable
    );

    List<Business> findByOwnerId(Long ownerId);
}