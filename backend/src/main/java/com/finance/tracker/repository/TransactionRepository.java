package com.finance.tracker.repository;

import com.finance.tracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {
    
    List<Transaction> findAllByUserIdAndDeletedFalse(Long userId);
    
    Optional<Transaction> findByIdAndUserIdAndDeletedFalse(Long id, Long userId);
    
    long countByCategoryIdAndDeletedFalse(Long categoryId);

    List<Transaction> findAllByUserIdAndCategoryIdAndTypeAndDeletedFalseAndTransactionDateBetween(
            Long userId, Long categoryId, com.finance.tracker.entity.TransactionType type, java.time.LocalDate startDate, java.time.LocalDate endDate
    );
}
