package ai.ravi.yelp.service;

import ai.ravi.yelp.dto.BusinessCreateRequest;
import ai.ravi.yelp.dto.BusinessResponse;
import ai.ravi.yelp.dto.BusinessSearchRequest;
import ai.ravi.yelp.entity.Business;
import ai.ravi.yelp.entity.User;
import ai.ravi.yelp.repository.BusinessRepository;
import ai.ravi.yelp.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;

    public BusinessService(final BusinessRepository businessRepository,
                           final UserRepository userRepository) {

        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
    }

    public BusinessResponse createBusiness(final BusinessCreateRequest request) {

        final User owner = userRepository.findById(request.getOwnerId())
            .orElseThrow(() -> new RuntimeException("User not found with id: " + request.getOwnerId()));

        final Business business = convertRequestToEntity(request, owner);

        business.setPhoneNumber(request.getPhoneNumber());
        business.setWebsite(request.getWebsite());
        business.setCategories(request.getCategories());

        final Business savedBusiness = businessRepository.save(business);
        return convertToResponse(savedBusiness);
    }

    private static Business convertRequestToEntity(final BusinessCreateRequest request,
                                                   final User owner) {
        return new Business(
                request.getName(),
                request.getDescription(),
                request.getAddress(),
                request.getCity(),
                request.getState(),
                request.getZipCode(),
                request.getLatitude(),
                request.getLongitude(),
                owner
        );
    }

    public Optional<BusinessResponse> getBusinessById(Long id) {
        return businessRepository.findById(id).map(this::convertToResponse);
    }

    public Page<BusinessResponse> searchBusinesses(final BusinessSearchRequest request) {
        final Pageable pageable = PageRequest.of(request.getPage(), request.getSize());

        Page<Business> businesses;

        boolean hasCategory = request.getCategory() != null && !request.getCategory().trim().isEmpty();
        boolean hasKeyword = request.getKeyword() != null && !request.getKeyword().trim().isEmpty();

        if (hasCategory && hasKeyword) {
            businesses = businessRepository.findBusinessesWithinRadiusCategoryAndKeyword(
                request.getLatitude(),
                request.getLongitude(),
                request.getRadiusKm(),
                request.getCategory(),
                request.getKeyword(),
                pageable
            );
        } else if (hasCategory) {
            businesses = businessRepository.findBusinessesWithinRadiusAndCategory(
                request.getLatitude(),
                request.getLongitude(),
                request.getRadiusKm(),
                request.getCategory(),
                pageable
            );
        } else if (hasKeyword) {
            businesses = businessRepository.findBusinessesWithinRadiusAndKeyword(
                request.getLatitude(),
                request.getLongitude(),
                request.getRadiusKm(),
                request.getKeyword(),
                pageable
            );
        } else {
            businesses = businessRepository.findBusinessesWithinRadius(
                request.getLatitude(),
                request.getLongitude(),
                request.getRadiusKm(),
                pageable
            );
        }
        return businesses.map(business -> getBusinessResponse(request, business));
    }

    private BusinessResponse getBusinessResponse(final BusinessSearchRequest request,
                                                 final Business business) {

        final BusinessResponse response = convertToResponse(business);
        return response.setDistanceKm(calculateDistance(
            request.getLatitude(),
            request.getLongitude(),
            business.getLatitude(),
            business.getLongitude()
        ));
    }

    public List<BusinessResponse> getBusinessesByOwner(final Long ownerId) {
        final List<Business> businesses = businessRepository.findByOwnerId(ownerId);
        return businesses.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    private double calculateDistance(final double lat1, final double lon1, final double lat2, final double lon2) {
        final int R = 6371;

        final double latDistance = Math.toRadians(lat2 - lat1);
        final double lonDistance = Math.toRadians(lon2 - lon1);
        final double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        final double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    private BusinessResponse convertToResponse(final Business business) {

        final BusinessResponse response = new BusinessResponse();
        response.setId(business.getId());
        response.setName(business.getName());
        response.setDescription(business.getDescription());
        response.setAddress(business.getAddress());
        response.setCity(business.getCity());
        response.setState(business.getState());
        response.setZipCode(business.getZipCode());
        response.setLatitude(business.getLatitude());
        response.setLongitude(business.getLongitude());
        response.setPhoneNumber(business.getPhoneNumber());
        response.setWebsite(business.getWebsite());
        response.setCategories(business.getCategories());
        response.setRating(business.getRating());
        response.setReviewCount(business.getReviewCount());
        response.setOwnerId(business.getOwner().getId());
        response.setOwnerName(business.getOwner().getFirstName() + " " + business.getOwner().getLastName());
        response.setCreatedAt(business.getCreatedAt());
        response.setUpdatedAt(business.getUpdatedAt());
        return response;
    }
}