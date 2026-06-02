package handlers

import (
	"nailstudio/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

func GetEmployees(c *gin.Context) {
	rows, _ := config.DB.Query(
		`SELECT id, name, email, role FROM users WHERE role = 'employee'`,
	)
	defer rows.Close()

	var employees []gin.H
	for rows.Next() {
		var id, name, email, role string
		rows.Scan(&id, &name, &email, &role)
		employees = append(employees, gin.H{
			"id": id, "name": name,
			"email": email, "role": role,
		})
	}
	c.JSON(http.StatusOK, employees)
}
