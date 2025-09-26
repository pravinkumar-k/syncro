import React from "react";
import heroImage from "../images/Netgear.jpg";

const products = [
  {
    title: "Netgear Nighthawk Router",
    description: "High-speed Wi-Fi 6 router for gaming and streaming.",
  },
  {
    title: "Netgear Orbi Mesh",
    description: "Mesh Wi-Fi system to cover large homes with seamless connectivity.",
  },
  {
    title: "Netgear AC1200 Router",
    description: "Affordable router for small homes and apartments.",
  },
  {
    title: "Netgear WiFi Extender",
    description: "Boost your Wi-Fi coverage in hard-to-reach areas.",
  },
];

const HomePage = () => {
  const heroStyle = {
    width: "100%",
    height: "100%",
    marginTop: "20px",
    overflow: "hidden",
  };

  const heroImgStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    display: "block",
  };

  const sectionStyle = {
    padding: "60px 20px",
    backgroundColor: "#f3f3f3",
    textAlign: "center",
  };

  const cardContainerStyle = {
    display: "flex",          // horizontal alignment
    flexDirection: "row",     // cards in a row
    justifyContent: "center", // center row
    flexWrap: "wrap",         // wrap to next line if screen is small
    gap: "20px",              // space between cards
  };

  const cardStyle = {
    backgroundColor: "#fff",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
    padding: "20px",
    width: "250px",
    boxSizing: "border-box",
  };

  const cardTitleStyle = {
    fontSize: "18px",
    fontWeight: "600",
    marginBottom: "10px",
  };

  const cardDescStyle = {
    color: "#555",
  };

  const sectionTitleStyle = {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "30px",
  };

  return (
    <div>
      {/* Hero Image */}
      <div style={heroStyle}>
        <img src={heroImage} alt="Hero" style={heroImgStyle} />
      </div>

      {/* Products Section */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>Our Products</h2>
        <div style={cardContainerStyle}>
          {products.map((product, index) => (
            <div key={index} style={cardStyle}>
              <h3 style={cardTitleStyle}>{product.title}</h3>
              <p style={cardDescStyle}>{product.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
