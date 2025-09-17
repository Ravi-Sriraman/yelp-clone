package ai.ravi.yelp.controller;

import ai.ravi.yelp.dto.BusinessCreateRequest;
import ai.ravi.yelp.dto.BusinessResponse;
import ai.ravi.yelp.dto.BusinessSearchRequest;
import ai.ravi.yelp.service.BusinessService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/businesses")
public class BusinessController {

    private final BusinessService businessService;

    @Autowired
    public BusinessController(BusinessService businessService) {
        this.businessService = businessService;
    }

    @PostMapping
    public ResponseEntity<BusinessResponse> createBusiness(@Valid @RequestBody final BusinessCreateRequest request) {
        try {
            final BusinessResponse response = businessService.createBusiness(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusinessResponse> getBusinessById(@PathVariable final Long id) {
        return businessService.getBusinessById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<Page<BusinessResponse>> searchBusinesses(@Valid @ModelAttribute final BusinessSearchRequest request) {
        final Page<BusinessResponse> businesses = businessService.searchBusinesses(request);
        return ResponseEntity.ok(businesses);
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<BusinessResponse>> getBusinessesByOwner(@PathVariable final Long ownerId) {
        final List<BusinessResponse> businesses = businessService.getBusinessesByOwner(ownerId);
        return ResponseEntity.ok(businesses);
    }
}