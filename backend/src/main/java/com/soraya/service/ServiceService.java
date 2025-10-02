package com.soraya.service;

import com.soraya.model.Service;
import com.soraya.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
public class ServiceService {

    @Autowired
    private ServiceRepository serviceRepository;

    public List<Service> getAllActiveServices() {
        return serviceRepository.findByIsActiveTrueOrderByDisplayOrderAscCreatedAtDesc();
    }

    public List<Service> getFeaturedServices() {
        return serviceRepository.findByIsFeaturedTrueAndIsActiveTrueOrderByDisplayOrderAsc();
    }

    public Service getServiceById(UUID id) {
        return serviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found with id: " + id));
    }

    public Service getServiceByCode(String serviceCode) {
        return serviceRepository.findByServiceCode(serviceCode)
                .orElseThrow(() -> new RuntimeException("Service not found with code: " + serviceCode));
    }

    public List<Service> searchServices(String searchTerm) {
        return serviceRepository.searchServices(searchTerm);
    }

    public List<Service> getServicesWithPricing() {
        return serviceRepository.findServicesWithPricingOrderByPrice();
    }

    public Service createService(Service service) {
        if (serviceRepository.existsByServiceCode(service.getServiceCode())) {
            throw new RuntimeException("Service with code " + service.getServiceCode() + " already exists");
        }
        return serviceRepository.save(service);
    }

    public Service updateService(UUID id, Service serviceUpdate) {
        Service existingService = getServiceById(id);

        // Update only non-null fields
        if (serviceUpdate.getName() != null) {
            existingService.setName(serviceUpdate.getName());
        }
        if (serviceUpdate.getDescription() != null) {
            existingService.setDescription(serviceUpdate.getDescription());
        }
        if (serviceUpdate.getShortDescription() != null) {
            existingService.setShortDescription(serviceUpdate.getShortDescription());
        }
        if (serviceUpdate.getFeatures() != null) {
            existingService.setFeatures(serviceUpdate.getFeatures());
        }
        if (serviceUpdate.getStartingPrice() != null) {
            existingService.setStartingPrice(serviceUpdate.getStartingPrice());
        }
        if (serviceUpdate.getCurrency() != null) {
            existingService.setCurrency(serviceUpdate.getCurrency());
        }
        if (serviceUpdate.getIsFeatured() != null) {
            existingService.setIsFeatured(serviceUpdate.getIsFeatured());
        }
        if (serviceUpdate.getDisplayOrder() != null) {
            existingService.setDisplayOrder(serviceUpdate.getDisplayOrder());
        }
        if (serviceUpdate.getImageUrl() != null) {
            existingService.setImageUrl(serviceUpdate.getImageUrl());
        }
        if (serviceUpdate.getIsActive() != null) {
            existingService.setIsActive(serviceUpdate.getIsActive());
        }

        return serviceRepository.save(existingService);
    }

    public void deleteService(UUID id) {
        Service service = getServiceById(id);
        service.setIsActive(false); // Soft delete
        serviceRepository.save(service);
    }

    public long getActiveServiceCount() {
        return serviceRepository.countByIsActiveTrue();
    }

    public long getFeaturedServiceCount() {
        return serviceRepository.countByIsFeaturedTrueAndIsActiveTrue();
    }

    public boolean serviceCodeExists(String serviceCode) {
        return serviceRepository.existsByServiceCode(serviceCode);
    }
}