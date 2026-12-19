package com.dccove.backend.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.security.concurrent.DelegatingSecurityContextExecutorService;

import java.util.concurrent.*;

import static com.dccove.backend.constant.AppConstants.*;

@Configuration
@EnableAsync
@Slf4j
public class AsyncConfig {

    @Bean(name = IO_BOUND_ASYNC_EXECUTOR, destroyMethod = "close")
    public ExecutorService ioBoundAsyncExecutor() {
        ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor();
        return new DelegatingSecurityContextExecutorService(executor);
    }

    @Bean(name = CPU_BOUND_ASYNC_EXECUTOR)
    public ExecutorService cpuBoundAsyncExecutor() {
        int cores = Runtime.getRuntime().availableProcessors();
        log.info("CPU cores detected = {}", cores);
        ThreadPoolExecutor executor = new ThreadPoolExecutor(
                cores,
                cores,
                0L,
                TimeUnit.MILLISECONDS,
                new SynchronousQueue<>(),
                new ThreadPoolExecutor.AbortPolicy()
        );
        return new DelegatingSecurityContextExecutorService(executor);
    }
}


/*@Configuration
public class AsyncConfig {

    @Bean(name = "asyncTaskExecutor")
    public Executor asyncTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(5);      // always alive threads
        executor.setMaxPoolSize(10);      // max threads
        executor.setQueueCapacity(25);    // waiting tasks
        executor.setThreadNamePrefix("AsyncTaskExecutor-");
        executor.initialize();
        return executor;
    }

    @Bean
    public Executor defaultAsyncExecutor() {
        return asyncTaskExecutor(); // fallback for @Async without qualifier
    }
}*/