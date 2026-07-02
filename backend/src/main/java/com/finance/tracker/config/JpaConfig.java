package com.finance.tracker.config;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration
@EntityScan(basePackages = "com.finance.tracker.entity")
@EnableJpaRepositories(basePackages = "com.finance.tracker.repository")
public class JpaConfig {
}
