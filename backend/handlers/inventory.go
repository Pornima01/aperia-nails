package handlers

import (
	"nailstudio/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetInventory(c *gin.Context) {
	rows, _ := config.DB.Query(
		`SELECT id, product_name, category, quantity, low_stock_limit FROM inventory`,
	)
	defer rows.Close()

	var items []gin.H
	for rows.Next() {
		var id, name, category string
		var qty, limit int
		rows.Scan(&id, &name, &category, &qty, &limit)
		items = append(items, gin.H{
			"id": id, "product_name": name,
			"category": category, "quantity": qty,
			"low_stock_limit": limit,
		})
	}
	c.JSON(http.StatusOK, items)
}

func UpdateInventory(c *gin.Context) {
	id := c.Param("id")
	var body struct {
		Quantity int `json:"quantity"`
	}
	c.ShouldBindJSON(&body)
	config.DB.Exec(`UPDATE inventory SET quantity = $1 WHERE id = $2`, body.Quantity, id)
	c.JSON(http.StatusOK, gin.H{"message": "Updated"})
}
