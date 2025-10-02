package com.soraya.controller;

import com.soraya.model.Service;
import com.soraya.service.ServiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/services")
@CrossOrigin(origins = "*")
public class ServiceController {

    @Autowired
    private ServiceService serviceService;

    @GetMapping
    public ResponseEntity<List<Service>> getAllServices() {
        List<Service> services = serviceService.getAllActiveServices();
        return ResponseEntity.ok(services);
    }

    @GetMapping("/featured")
    public ResponseEntity<List<Service>> getFeaturedServices() {
        List<Service> featuredServices = serviceService.getFeaturedServices();
        return ResponseEntity.ok(featuredServices);
    }

    @GetMapping("/{code}")
    public ResponseEntity<Service> getServiceByCode(@PathVariable String code) {
        try {
            Service service = serviceService.getServiceByCode(code);
            return ResponseEntity.ok(service);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Service>> searchServices(@RequestParam("q") String searchTerm) {
        List<Service> services = serviceService.searchServices(searchTerm);
        return ResponseEntity.ok(services);
    }

    @GetMapping("/with-pricing")
    public ResponseEntity<List<Service>> getServicesWithPricing() {
        List<Service> services = serviceService.getServicesWithPricing();
        return ResponseEntity.ok(services);
    }

    @GetMapping("/stats")
    public ResponseEntity<ServiceStats> getServiceStats() {
        ServiceStats stats = new ServiceStats(
                serviceService.getActiveServiceCount(),
                serviceService.getFeaturedServiceCount()
        );
        return ResponseEntity.ok(stats);
    }

    // DTO for service statistics
    public static class ServiceStats {
        private final long totalActiveServices;
        private final long featuredServices;

        public ServiceStats(long totalActiveServices, long featuredServices) {
            this.totalActiveServices = totalActiveServices;
            this.featuredServices = featuredServices;
        }

        public long getTotalActiveServices() { return totalActiveServices; }
        public long getFeaturedServices() { return featuredServices; }
    }
}