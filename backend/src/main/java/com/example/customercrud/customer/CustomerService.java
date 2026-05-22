package com.example.customercrud.customer;

import com.example.customercrud.common.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<Customer> findAll(String search) {
        if (search == null || search.trim().isEmpty()) {
            return customerRepository.findAll();
        }

        String value = search.trim();
        return customerRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrCityContainingIgnoreCase(
                value,
                value,
                value,
                value
        );
    }

    @Transactional(readOnly = true)
    public Customer findById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer with id " + id + " was not found."));
    }

    public Customer create(Customer customer) {
        if (customerRepository.existsByEmailIgnoreCase(customer.getEmail())) {
            throw new IllegalArgumentException("A customer with that email already exists.");
        }
        return customerRepository.save(customer);
    }

    public Customer update(Long id, Customer updatedCustomer) {
        Customer existing = findById(id);

        if (customerRepository.existsByEmailIgnoreCaseAndIdNot(updatedCustomer.getEmail(), id)) {
            throw new IllegalArgumentException("A customer with that email already exists.");
        }

        existing.setFirstName(updatedCustomer.getFirstName());
        existing.setLastName(updatedCustomer.getLastName());
        existing.setEmail(updatedCustomer.getEmail());
        existing.setPhone(updatedCustomer.getPhone());
        existing.setCity(updatedCustomer.getCity());
        existing.setStatus(updatedCustomer.getStatus());

        return customerRepository.save(existing);
    }

    public void delete(Long id) {
        Customer customer = findById(id);
        customerRepository.delete(customer);
    }
}
