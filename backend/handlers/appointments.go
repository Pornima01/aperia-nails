package handlers

import (
	"nailstudio/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Appointment struct {
	ID           string  `json:"id"`
	ClientID     string  `json:"client_id"`
	ServiceID    string  `json:"service_id"`
	EmployeeID   string  `json:"employee_id"`
	Date         string  `json:"date"`
	Time         string  `json:"time"`
	Discount     float64 `json:"discount"`
	Status       string  `json:"status"`
	ClientName   string  `json:"client_name"`
	ServiceName  string  `json:"service_name"`
	EmployeeName string  `json:"employee_name"`
	ClientPhone  string  `json:"client_phone"`
	ClientEmail  string  `json:"client_email"`
	DeleteReason string  `json:"delete_reason,omitempty"`
	CancelReason string  `json:"cancel_reason,omitempty"`
	DeletedAt    string  `json:"deleted_at,omitempty"`
	DeletedBy    string  `json:"deleted_by_name,omitempty"`
	CreatedAt    string  `json:"created_at"`
}

func GetAppointments(c *gin.Context) {
	date := c.Query("date")
	query := `
		SELECT
			a.id,
			COALESCE(a.client_id::text,''),
			COALESCE(a.service_id::text,''),
			COALESCE(a.employee_id::text,''),
			a.date::text, a.time,
			a.discount, a.status,
			COALESCE(cl.name,''),
			COALESCE(s.name,''),
			COALESCE(u.name,''),
			COALESCE(cl.phone,''),
			COALESCE(cl.email,''),
			COALESCE(a.cancel_reason,''),
			a.created_at::text
		FROM appointments a
		LEFT JOIN clients cl ON cl.id = a.client_id
		LEFT JOIN services  s  ON s.id  = a.service_id
		LEFT JOIN users     u  ON u.id  = a.employee_id
		WHERE a.deleted_at IS NULL`
	args := []any{}
	if date != "" {
		query += " AND a.date = $1"
		args = append(args, date)
	}
	query += " ORDER BY a.time ASC"

	rows, err := config.DB.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	var list []Appointment
	for rows.Next() {
		var a Appointment
		rows.Scan(&a.ID, &a.ClientID, &a.ServiceID, &a.EmployeeID,
			&a.Date, &a.Time, &a.Discount, &a.Status,
			&a.ClientName, &a.ServiceName, &a.EmployeeName,
			&a.ClientPhone, &a.ClientEmail,
			&a.CancelReason, &a.CreatedAt)
		list = append(list, a)
	}
	if list == nil {
		list = []Appointment{}
	}
	c.JSON(http.StatusOK, list)
}

func GetDeletedAppointments(c *gin.Context) {
	rows, err := config.DB.Query(`
		SELECT
			a.id,
			COALESCE(a.client_id::text,''),
			COALESCE(a.service_id::text,''),
			COALESCE(a.employee_id::text,''),
			a.date::text, a.time,
			a.discount, a.status,
			COALESCE(cl.name,''),
			COALESCE(s.name,''),
			COALESCE(u.name,''),
			COALESCE(cl.phone,''),
			COALESCE(cl.email,''),
			COALESCE(a.delete_reason,''),
			COALESCE(a.cancel_reason,''),
			COALESCE(a.deleted_at::text,''),
			COALESCE(du.name,''),
			a.created_at::text
		FROM appointments a
		LEFT JOIN clients cl ON cl.id = a.client_id
		LEFT JOIN services  s  ON s.id  = a.service_id
		LEFT JOIN users     u  ON u.id  = a.employee_id
		LEFT JOIN users    du  ON du.id = a.deleted_by
		WHERE a.deleted_at IS NOT NULL
		ORDER BY a.deleted_at DESC`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	var list []Appointment
	for rows.Next() {
		var a Appointment
		rows.Scan(&a.ID, &a.ClientID, &a.ServiceID, &a.EmployeeID,
			&a.Date, &a.Time, &a.Discount, &a.Status,
			&a.ClientName, &a.ServiceName, &a.EmployeeName,
			&a.ClientPhone, &a.ClientEmail,
			&a.DeleteReason, &a.CancelReason,
			&a.DeletedAt, &a.DeletedBy, &a.CreatedAt)
		list = append(list, a)
	}
	if list == nil {
		list = []Appointment{}
	}
	c.JSON(http.StatusOK, list)
}

func CreateAppointment(c *gin.Context) {
	var body Appointment
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var id string
	err := config.DB.QueryRow(`
		INSERT INTO appointments (client_id, service_id, employee_id, date, time, discount, status)
		VALUES ($1, $2, NULLIF($3,'')::uuid, $4, $5, $6, 'pending') RETURNING id
	`, body.ClientID, body.ServiceID, body.EmployeeID, body.Date, body.Time, body.Discount).Scan(&id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"id": id})
}

func UpdateAppointment(c *gin.Context) {
	id := c.Param("id")
	var body struct {
		ServiceID  string  `json:"service_id"`
		EmployeeID string  `json:"employee_id"`
		Date       string  `json:"date"`
		Time       string  `json:"time"`
		Discount   float64 `json:"discount"`
		Status     string  `json:"status"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	_, err := config.DB.Exec(`
		UPDATE appointments SET
			service_id = $1, employee_id = NULLIF($2,'')::uuid,
			date = $3, time = $4, discount = $5, status = $6
		WHERE id = $7 AND deleted_at IS NULL
	`, body.ServiceID, body.EmployeeID, body.Date, body.Time, body.Discount, body.Status, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Updated"})
}

func UpdateAppointmentStatus(c *gin.Context) {
	id := c.Param("id")
	var body struct {
		Status string `json:"status"`
		Reason string `json:"reason"`
	}
	c.ShouldBindJSON(&body)
	var err error
	if body.Status == "cancelled" && body.Reason != "" {
		_, err = config.DB.Exec(
			`UPDATE appointments SET status=$1, cancel_reason=$2 WHERE id=$3 AND deleted_at IS NULL`,
			body.Status, body.Reason, id)
	} else {
		_, err = config.DB.Exec(
			`UPDATE appointments SET status=$1 WHERE id=$2 AND deleted_at IS NULL`,
			body.Status, id)
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Updated"})
}

func DeleteAppointment(c *gin.Context) {
	id := c.Param("id")
	var body struct {
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || body.Reason == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "reason is required"})
		return
	}
	userID, _ := c.Get("userID")
	_, err := config.DB.Exec(`
		UPDATE appointments SET
			deleted_at = NOW(), deleted_by = $1::uuid, delete_reason = $2
		WHERE id = $3 AND deleted_at IS NULL
	`, userID, body.Reason, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Moved to deleted"})
}

func PermanentDeleteAppointment(c *gin.Context) {
	role, _ := c.Get("role")
	if role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "admin only"})
		return
	}
	id := c.Param("id")
	_, err := config.DB.Exec(`DELETE FROM appointments WHERE id = $1`, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Permanently deleted"})
}

func PublicBookAppointment(c *gin.Context) {
	var body struct {
		ClientName string `json:"client_name"`
		Phone      string `json:"phone"`
		Email      string `json:"email"`
		ServiceID  string `json:"service_id"`
		Date       string `json:"date"`
		Time       string `json:"time"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var clientID string
	config.DB.QueryRow(`
		INSERT INTO clients (name, phone, email)
		VALUES ($1, $2, NULLIF($3,''))
		ON CONFLICT (phone) DO UPDATE
			SET name = EXCLUDED.name,
			    email = COALESCE(EXCLUDED.email, clients.email)
		RETURNING id
	`, body.ClientName, body.Phone, body.Email).Scan(&clientID)

	var apptID string
	config.DB.QueryRow(`
		INSERT INTO appointments (client_id, service_id, date, time, status)
		VALUES ($1, $2, $3, $4, 'pending') RETURNING id
	`, clientID, body.ServiceID, body.Date, body.Time).Scan(&apptID)

	c.JSON(http.StatusCreated, gin.H{"message": "Appointment booked!", "id": apptID})
}
