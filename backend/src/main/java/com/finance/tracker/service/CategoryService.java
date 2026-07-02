package com.finance.tracker.service;

import com.finance.tracker.dto.CategoryRequest;
import com.finance.tracker.dto.CategoryResponse;
import com.finance.tracker.entity.Category;
import com.finance.tracker.entity.User;
import com.finance.tracker.exception.BadRequestException;
import com.finance.tracker.exception.ResourceNotFoundException;
import com.finance.tracker.mapper.EntityMapper;
import com.finance.tracker.repository.CategoryRepository;
import com.finance.tracker.repository.TransactionRepository;
import com.finance.tracker.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            TransactionRepository transactionRepository,
            UserRepository userRepository) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CategoryResponse createCategory(Long userId, CategoryRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (categoryRepository.existsByNameAndUserId(request.getName(), userId)) {
            throw new BadRequestException("Category with name '" + request.getName() + "' already exists!");
        }

        Category category = Category.builder()
                .name(request.getName())
                .user(user)
                .build();

        Category savedCategory = categoryRepository.save(category);
        return EntityMapper.toCategoryResponse(savedCategory);
    }

    @Transactional
    public CategoryResponse updateCategory(Long userId, Long categoryId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found or access denied"));

        // If name changes, check for uniqueness
        if (!category.getName().equalsIgnoreCase(request.getName()) &&
                categoryRepository.existsByNameAndUserId(request.getName(), userId)) {
            throw new BadRequestException("Category with name '" + request.getName() + "' already exists!");
        }

        category.setName(request.getName());
        Category updatedCategory = categoryRepository.save(category);
        return EntityMapper.toCategoryResponse(updatedCategory);
    }

    @Transactional
    public void deleteCategory(Long userId, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found or access denied"));

        // Do not allow deletion if transactions exist
        long count = transactionRepository.countByCategoryIdAndDeletedFalse(categoryId);
        if (count > 0) {
            throw new BadRequestException("Cannot delete category because it has active transactions attached.");
        }

        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories(Long userId) {
        return categoryRepository.findAllByUserId(userId).stream()
                .map(EntityMapper::toCategoryResponse)
                .collect(Collectors.toList());
    }
}
