package handlers

import (
	"nailstudio/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Client struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Phone     string `json:"phone"`
	Notes     string `json:"notes"`
	CreatedAt string `json:"created_at"`
}

func GetClients(c *gin.Context) {
	rows, err := config.DB.Query(
		`SELECT id, name, phone, COALESCE(notes,''), created_at FROM clients ORDER BY created_at DESC`,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var clients []Client
	for rows.Next() {
		var cl Client
		rows.Scan(&cl.ID, &cl.Name, &cl.Phone, &cl.Notes, &cl.CreatedAt)
		clients = append(clients, cl)
	}
	c.JSON(http.StatusOK, clients)
}

func CreateClient(c *gin.Context) {
	var body Client
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var id string
	err := config.DB.QueryRow(
		`INSERT INTO clients (name, phone, notes) VALUES ($1, $2, $3) RETURNING id`,
		body.Name, body.Phone, body.Notes,
	).Scan(&id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": id})
}
