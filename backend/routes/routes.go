package routes

import (
	"nailstudio/handlers"
	"nailstudio/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	api := r.Group("/api")

	// Public
	api.POST("/auth/login", handlers.Login)
	api.POST("/public/book", handlers.PublicBookAppointment)
	api.GET("/services", handlers.GetServices)

	// Protected
	auth := api.Group("/")
	auth.Use(middleware.AuthMiddleware())
	{
		auth.GET("/dashboard", handlers.GetDashboardStats)

		// Appointments
		auth.GET("/appointments", handlers.GetAppointments)
		auth.GET("/appointments/deleted", handlers.GetDeletedAppointments)
		auth.POST("/appointments", handlers.CreateAppointment)
		auth.PATCH("/appointments/:id", handlers.UpdateAppointment)
		auth.PATCH("/appointments/:id/status", handlers.UpdateAppointmentStatus)
		auth.DELETE("/appointments/:id", handlers.DeleteAppointment)
		auth.DELETE("/appointments/:id/permanent", handlers.PermanentDeleteAppointment)

		// Clients
		auth.GET("/clients", handlers.GetClients)
		auth.POST("/clients", handlers.CreateClient)

		// Inventory
		auth.GET("/inventory", handlers.GetInventory)
		auth.PATCH("/inventory/:id", handlers.UpdateInventory)

		// Employees
		auth.GET("/employees", handlers.GetEmployees)
	}
}
