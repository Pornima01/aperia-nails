package handlers

import (
	"nailstudio/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetServices(c *gin.Context) {
	rows, _ := config.DB.Query(`SELECT id, name, price, duration_minutes FROM services`)
	defer rows.Close()

	var services []gin.H
	for rows.Next() {
		var id, name string
		var price float64
		var duration int
		rows.Scan(&id, &name, &price, &duration)
		services = append(services, gin.H{
			"id": id, "name": name,
			"price": price, "duration_minutes": duration,
		})
	}
	c.JSON(http.StatusOK, services)
}
