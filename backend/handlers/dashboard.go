package handlers

import (
	"nailstudio/config"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func GetDashboardStats(c *gin.Context) {
	today := time.Now().Format("2006-01-02")

	var todayClients int
	config.DB.QueryRow(
		`SELECT COUNT(*) FROM appointments WHERE date = $1`, today,
	).Scan(&todayClients)

	var todayRevenue float64
	config.DB.QueryRow(`
		SELECT COALESCE(SUM(s.price - a.discount), 0)
		FROM appointments a
		JOIN services s ON s.id = a.service_id
		WHERE a.date = $1 AND a.status = 'completed'
	`, today).Scan(&todayRevenue)

	var lowStockCount int
	config.DB.QueryRow(
		`SELECT COUNT(*) FROM inventory WHERE quantity <= low_stock_limit`,
	).Scan(&lowStockCount)

	var bestEmployee string
	config.DB.QueryRow(`
		SELECT u.name FROM appointments a
		JOIN users u ON u.id = a.employee_id
		WHERE a.date = $1 AND a.status = 'completed'
		GROUP BY u.name
		ORDER BY COUNT(*) DESC
		LIMIT 1
	`, today).Scan(&bestEmployee)

	if bestEmployee == "" {
		bestEmployee = "No data yet"
	}

	c.JSON(http.StatusOK, gin.H{
		"today_clients":   todayClients,
		"today_revenue":   todayRevenue,
		"low_stock_count": lowStockCount,
		"best_employee":   bestEmployee,
	})
}
