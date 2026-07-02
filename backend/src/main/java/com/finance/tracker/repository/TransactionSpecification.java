package com.finance.tracker.repository;

import com.finance.tracker.entity.Currency;
import com.finance.tracker.entity.Transaction;
import com.finance.tracker.entity.TransactionType;
import org.springframework.data.jpa.domain.Specification;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;

public class TransactionSpecification {

    public static Specification<Transaction> getFilterSpecification(
            Long userId,
            Long categoryId,
            TransactionType type,
            Integer month,
            Integer year,
            Currency currency,
            String search) {

        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always scope to the user and non-deleted transactions
            predicates.add(criteriaBuilder.equal(root.get("user").get("id"), userId));
            predicates.add(criteriaBuilder.equal(root.get("deleted"), false));

            if (categoryId != null) {
                predicates.add(criteriaBuilder.equal(root.get("category").get("id"), categoryId));
            }

            if (type != null) {
                predicates.add(criteriaBuilder.equal(root.get("type"), type));
            }

            if (currency != null) {
                predicates.add(criteriaBuilder.equal(root.get("currency"), currency));
            }

            if (year != null) {
                if (month != null) {
                    LocalDate startDate = LocalDate.of(year, month, 1);
                    LocalDate endDate = startDate.with(TemporalAdjusters.lastDayOfMonth());
                    predicates.add(criteriaBuilder.between(root.get("transactionDate"), startDate, endDate));
                } else {
                    LocalDate startDate = LocalDate.of(year, 1, 1);
                    LocalDate endDate = LocalDate.of(year, 12, 31);
                    predicates.add(criteriaBuilder.between(root.get("transactionDate"), startDate, endDate));
                }
            } else if (month != null) {
                // If only month is provided, match by month field via database extraction
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.function("MONTH", Integer.class, root.get("transactionDate")),
                        month
                ));
            }

            if (search != null && !search.trim().isEmpty()) {
                String searchPattern = "%" + search.toLowerCase() + "%";
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("description")),
                        searchPattern
                ));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
