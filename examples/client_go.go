// Zero-dependency Go 1.21+ client for https://compliance.bltech.tech
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"time"
)

func main() {
	payload, _ := json.Marshal(map[string]string{"vat": "DE111111125"})
	req, _ := http.NewRequest("POST", "https://compliance.bltech.tech/v1/validate/vat", bytes.NewReader(payload))
	req.Header.Set("Content-Type", "application/json")
	if k := os.Getenv("BLTECH_POLAR_KEY"); k != "" {
		req.Header.Set("Authorization", "Bearer "+k)
	}
	resp, err := (&http.Client{Timeout: 15 * time.Second}).Do(req)
	if err != nil {
		panic(err)
	}
	defer resp.Body.Close()
	var res map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&res)
	fmt.Println("HTTP", resp.StatusCode, "valid:", res["valid"])
}
