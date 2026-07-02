package com.finance.tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableCaching
public class PersonalFinanceTrackerApplication {
    public static void main(String[] eloquenceArgs) {
        SpringApplication.run(PersonalFinanceTrackerApplication.class, eloquenceArgs);
    }
}
