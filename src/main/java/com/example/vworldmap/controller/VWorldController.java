package com.example.vworldmap.controller;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
public class VWorldController {

    private final RestTemplate restTemplate = new RestTemplate();

    private final String VWORLD_KEY = "9C10E60A-7090-31D8-A727-9E87A2899797";
    private final String KAKAO_KEY = "be95aa1b0b3ab3d23f07962a982d0f35";

    // ==========================
    // 좌표 → 주소
    // ==========================
    @GetMapping("/getAddress")
    public ResponseEntity<String> getAddress(@RequestParam double lon, @RequestParam double lat) {
        String url = String.format(
                "https://api.vworld.kr/req/address?service=address&request=getAddress&version=2.0" +
                        "&crs=epsg:4326&point=%f,%f&type=parcel&format=json&key=%s",
                lon, lat, VWORLD_KEY
        );
        return ResponseEntity.ok(restTemplate.getForObject(url, String.class));
    }

    // ==========================
    // Kakao 길찾기
    // ==========================
    @GetMapping("/kakao/route")
    public ResponseEntity<String> kakaoRoute(
            @RequestParam String start,
            @RequestParam String end) {

        String url = "https://apis-navi.kakaomobility.com/v1/directions"
                + "?origin=" + getCoord(start)
                + "&destination=" + getCoord(end);

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "KakaoAK " + KAKAO_KEY);

        HttpEntity<Void> entity = new HttpEntity<>(headers);
        ResponseEntity<String> res =
                restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

        return res;
    }

    // ==========================
    // 장소명 → 좌표 (Kakao 검색)
    // ==========================
    private String getCoord(String keyword) {
        String url = "https://dapi.kakao.com/v2/local/search/keyword.json?query=" + keyword;

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "KakaoAK " + KAKAO_KEY);

        HttpEntity<Void> entity = new HttpEntity<>(headers);
        ResponseEntity<String> res =
                restTemplate.exchange(url, HttpMethod.GET, entity, String.class);

        String body = res.getBody();
        String x = body.split("\"x\":\"")[1].split("\"")[0];
        String y = body.split("\"y\":\"")[1].split("\"")[0];

        return x + "," + y;
    }
}
