import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { dashboardService } from "../services/dashboardService";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalVisitors: 0,
    totalRegistrations: 0,
    activeUsers: 0,
    pendingTasks: 0,
  });
  const [visitorData, setVisitorData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        statsData,
        visitorsData,
        _registrationsData,
        activitiesData,
        registrationTypesData,
      ] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getVisitorData(),
        dashboardService.getRegistrationData(),
        dashboardService.getRecentActivities(),
        dashboardService.getRegistrationTypes(),
      ]);

      setStats(statsData || {});
      setVisitorData(visitorsData || []);
      setRecentActivities(activitiesData || []);
      setPieData(registrationTypesData || []);
    } catch (err) {
      setError("❌ Failed to fetch dashboard data. Please try again.");
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const intervalId = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const StatCard = ({ title, value, iconClass, colorClass }) => (
    <div className="col-12 col-md-6 col-lg-3 mb-3">
      <div className={`card shadow-sm border-0`}>
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            <p className="text-muted mb-1">{title}</p>
            <h4 className="fw-bold">{value?.toLocaleString?.() ?? 0}</h4>
          </div>
          <div className={`rounded-circle p-3 text-white ${colorClass}`}>
            <i className={`bi ${iconClass}`}></i>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading && !stats.totalVisitors) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Dashboard</h2>
        <button
          className="btn btn-primary"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="row">
        <StatCard
          title="Total Visitors"
          value={stats.totalVisitors}
          iconClass="bi-people"
          colorClass="bg-primary"
        />
        <StatCard
          title="Total Registrations"
          value={stats.totalRegistrations}
          iconClass="bi-calendar-event"
          colorClass="bg-success"
        />
        <StatCard
          title="Active Users"
          value={stats.activeUsers}
          iconClass="bi-graph-up-arrow"
          colorClass="bg-warning"
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          iconClass="bi-bell"
          colorClass="bg-danger"
        />
      </div>

      {/* Charts */}
      <div className="row my-4">
        {/* Weekly Visitors */}
        <div className="col-md-8 mb-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>Weekly Visitors</h5>
              {visitorData?.length > 0 ? (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visitorData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="visitors" fill="#007bff" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-muted text-center my-5">
                  No visitor data available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Registration Types */}
        <div className="col-md-4 mb-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>Registration Types</h5>
              {pieData?.length > 0 ? (
                <div style={{ width: "100%", height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-muted text-center my-5">
                  No registration data available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities & Quick Actions */}
      <div className="row">
        {/* Recent Activities */}
        <div className="col-md-8 mb-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5>Recent Activities</h5>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={fetchDashboardData}
                  disabled={loading}
                >
                  Refresh
                </button>
              </div>
              {recentActivities?.length > 0 ? (
                <ul className="list-group list-group-flush">
                  {recentActivities.map((activity) => (
                    <li
                      className="list-group-item d-flex justify-content-between"
                      key={activity.id}
                    >
                      <span>
                        <i className="bi bi-bell text-primary me-2"></i>
                        {activity.action}
                      </span>
                      <small className="text-muted">
                        {activity.user} • {activity.time}
                      </small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted text-center py-3">
                  No recent activities yet
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="col-md-4 mb-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5>Quick Actions</h5>
              <div className="d-grid gap-2">
                <button className="btn btn-primary">
                  <i className="bi bi-plus-lg me-2"></i> Add New Event
                </button>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-pencil-square me-2"></i> Edit Schedule
                </button>
                <button className="btn btn-outline-secondary">
                  <i className="bi bi-file-earmark-text me-2"></i> View Reports
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;