package com.example.vworldmap.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class TestDbController {

    private final JdbcTemplate jdbcTemplate;

    public TestDbController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/db/test")
    public List<Map<String, Object>> test() {
        return jdbcTemplate.queryForList("""
        SELECT 
            id,
            address,
            ST_X(geom) AS lon,
            ST_Y(geom) AS lat
        FROM marker
    """);
    }
}
