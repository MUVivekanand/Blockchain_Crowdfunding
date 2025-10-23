import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { getContract } from "../src/utils/Contract.js";

function MyContributions({ account, onBack }) {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalContributed, setTotalContributed] = useState("0");

  useEffect(() => {
    loadMyContributions();
  }, [account]);

  const loadMyContributions = async () => {
    if (!account) {
      setLoading(false);
      return;
    }

    try {
      const contract = await getContract();
      const campaigns = await contract.getCampaigns();
      
      let myContributions = [];
      let total = 0;

      for (let i = 0; i < campaigns.length; i++) {
        const contribution = await contract.myContribution(i);
        if (contribution > 0) {
          const amount = ethers.formatEther(contribution);
          myContributions.push({
            id: i,
            title: campaigns[i].title,
            description: campaigns[i].description,
            image: campaigns[i].image,
            target: ethers.formatEther(campaigns[i].target),
            amountCollected: ethers.formatEther(campaigns[i].amountCollected),
            deadline: new Date(Number(campaigns[i].deadline) * 1000).toLocaleString(),
            owner: campaigns[i].owner,
            myDonation: amount
          });
          total += parseFloat(amount);
        }
      }

      setContributions(myContributions);
      setTotalContributed(total.toFixed(4));
      setLoading(false);
    } catch (error) {
      console.error("Error loading contributions:", error);
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    },
    wrapper: {
      maxWidth: "1000px",
      margin: "0 auto"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "30px",
      color: "white"
    },
    title: {
      fontSize: "32px",
      fontWeight: "bold",
      margin: "0"
    },
    backButton: {
      padding: "10px 20px",
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      border: "2px solid white",
      borderRadius: "8px",
      color: "white",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "bold",
      transition: "all 0.3s ease",
      "&:hover": {
        backgroundColor: "white",
        color: "#667eea"
      }
    },
    statsContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "20px",
      marginBottom: "40px"
    },
    statCard: {
      backgroundColor: "white",
      padding: "25px",
      borderRadius: "15px",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
      textAlign: "center"
    },
    statLabel: {
      fontSize: "14px",
      color: "#666",
      fontWeight: "600",
      marginBottom: "10px",
      textTransform: "uppercase"
    },
    statValue: {
      fontSize: "28px",
      fontWeight: "bold",
      color: "#667eea"
    },
    contributionsContainer: {
      display: "grid",
      gap: "20px"
    },
    contributionCard: {
      backgroundColor: "white",
      borderRadius: "15px",
      overflow: "hidden",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)",
      transition: "transform 0.3s ease, box-shadow 0.3s ease",
      "&:hover": {
        transform: "translateY(-5px)",
        boxShadow: "0 15px 40px rgba(0, 0, 0, 0.3)"
      },
      display: "flex",
      flexDirection: "column"
    },
    imageContainer: {
      width: "100%",
      height: "200px",
      backgroundColor: "#f0f0f0",
      overflow: "hidden"
    },
    campaignImage: {
      width: "100%",
      height: "100%",
      objectFit: "cover"
    },
    cardContent: {
      padding: "25px"
    },
    campaignTitle: {
      fontSize: "20px",
      fontWeight: "bold",
      color: "#333",
      marginBottom: "10px"
    },
    campaignDescription: {
      fontSize: "14px",
      color: "#666",
      marginBottom: "15px",
      lineHeight: "1.5"
    },
    infoGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "15px",
      marginBottom: "15px"
    },
    infoItem: {
      fontSize: "13px",
      color: "#555"
    },
    infoLabel: {
      fontWeight: "bold",
      color: "#333",
      display: "block",
      marginBottom: "5px"
    },
    donationHighlight: {
      backgroundColor: "#f0f7ff",
      border: "2px solid #667eea",
      borderRadius: "10px",
      padding: "15px",
      marginTop: "15px",
      textAlign: "center"
    },
    donationAmount: {
      fontSize: "24px",
      fontWeight: "bold",
      color: "#667eea"
    },
    donationLabel: {
      fontSize: "12px",
      color: "#666",
      marginTop: "5px"
    },
    emptyState: {
      textAlign: "center",
      color: "white",
      padding: "60px 20px"
    },
    emptyIcon: {
      fontSize: "60px",
      marginBottom: "20px"
    },
    emptyText: {
      fontSize: "20px",
      fontWeight: "bold",
      marginBottom: "10px"
    },
    emptySubtext: {
      fontSize: "14px",
      opacity: "0.9"
    },
    loadingText: {
      color: "white",
      textAlign: "center",
      fontSize: "18px",
      padding: "60px 20px"
    },
    noWalletText: {
      color: "white",
      textAlign: "center",
      fontSize: "18px",
      padding: "60px 20px"
    },
    deadline: {
      fontSize: "12px",
      color: "#e74c3c",
      fontWeight: "bold"
    }
  };

  const handleBackClick = (e) => {
    e.preventDefault();
    onBack();
  };

  if (!account) {
    return (
      <div style={styles.container}>
        <div style={styles.wrapper}>
          <div style={styles.header}>
            <h1 style={styles.title}>💰 My Contributions</h1>
            <button style={{ ...styles.backButton }} onClick={handleBackClick}>
              ← Back
            </button>
          </div>
          <div style={styles.noWalletText}>
            Please connect your wallet to view your contributions.
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.wrapper}>
          <div style={styles.header}>
            <h1 style={styles.title}>💰 My Contributions</h1>
            <button style={{ ...styles.backButton }} onClick={handleBackClick}>
              ← Back
            </button>
          </div>
          <div style={styles.loadingText}>Loading your contributions...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        <div style={styles.header}>
          <h1 style={styles.title}>💰 My Contributions</h1>
          <button style={{ ...styles.backButton }} onClick={handleBackClick}>
            ← Back
          </button>
        </div>

        <div style={styles.statsContainer}>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Campaigns Supported</div>
            <div style={styles.statValue}>{contributions.length}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Total Contributed (ETH)</div>
            <div style={styles.statValue}>{totalContributed}</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statLabel}>Connected Wallet</div>
            <div style={{ ...styles.statValue, fontSize: "14px", wordBreak: "break-all" }}>
              {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          </div>
        </div>

        {contributions.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🚀</div>
            <div style={styles.emptyText}>No Contributions Yet</div>
            <div style={styles.emptySubtext}>
              You haven't donated to any campaigns yet. Go back and support a campaign!
            </div>
          </div>
        ) : (
          <div style={styles.contributionsContainer}>
            {contributions.map((contrib, idx) => (
              <div key={idx} style={styles.contributionCard}>
                {contrib.image && (
                  <div style={styles.imageContainer}>
                    <img src={contrib.image} alt={contrib.title} style={styles.campaignImage} />
                  </div>
                )}
                <div style={styles.cardContent}>
                  <h3 style={styles.campaignTitle}>{contrib.title}</h3>
                  <p style={styles.campaignDescription}>{contrib.description}</p>

                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <span style={styles.infoLabel}>Target Goal</span>
                      {contrib.target} ETH
                    </div>
                    <div style={styles.infoItem}>
                      <span style={styles.infoLabel}>Collected</span>
                      {contrib.amountCollected} ETH
                    </div>
                    <div style={styles.infoItem}>
                      <span style={styles.infoLabel}>Campaign Owner</span>
                      {contrib.owner.slice(0, 6)}...{contrib.owner.slice(-4)}
                    </div>
                    <div style={styles.infoItem}>
                      <span style={styles.infoLabel}>Deadline</span>
                      <span style={styles.deadline}>{contrib.deadline}</span>
                    </div>
                  </div>

                  <div style={styles.donationHighlight}>
                    <div style={styles.donationAmount}>+ {contrib.myDonation} ETH</div>
                    <div style={styles.donationLabel}>Your Contribution</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyContributions;