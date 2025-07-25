import React, { useEffect, useState } from "react";
import { Carousel, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import api from "../services/api";

const CarouselDisplay = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchCarouselItems = async () => {
      try {
        const res = await api.get("/carousel");
        setItems(res.data);
      } catch (err) {
        console.error("❌ Failed to load carousel items", err);
      }
    };
    fetchCarouselItems();
  }, []);

  if (items.length === 0) return null;

  return (
    <div 
      style={{ 
        maxWidth: "900px", 
        margin: "0 auto", 
        padding: "0" // ✅ remove padding 
      }}
    >
      <Carousel
        interval={3000}
        pause="hover"
        slide={false}
        className="compact-carousel" // ✅ custom class for fine-tuning
      >
        {items.map((item) => (
          <Carousel.Item key={item._id} style={{ margin: "0", padding: "0" }}>
            <div
              style={{
                width: "100%",
                height: "500px", // ✅ compact height
                overflow: "hidden",
                borderRadius: "12px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
              }}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>
            <Carousel.Caption style={{ padding: "5px 0", margin: 0 }}>
              <h6 style={{ marginBottom: "4px" }}>{item.title}</h6>
              <p style={{ marginBottom: "6px", fontSize: "14px" }}>
                {item.description}
              </p>
              {item.link && (
                <Button
                  variant="primary"
                  size="sm"
                  as={Link}
                  to={item.link}
                  style={{ marginTop: "4px" }}
                >
                  Learn More
                </Button>
              )}
            </Carousel.Caption>
          </Carousel.Item>
        ))}
      </Carousel>
    </div>
  );
};

export default CarouselDisplay;
