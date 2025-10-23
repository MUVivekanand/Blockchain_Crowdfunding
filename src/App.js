import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { getContract } from "../src/utils/Contract.js";
import MyContributions from "./MyContributions.js";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import './App.css';

function App() {
  const [account, setAccount] = useState("");
  const [campaigns, setCampaigns] = useState([]);
  const [donators, setDonators] = useState({});
  const [expandedCampaign, setExpandedCampaign] = useState(null);
  const [showMyContributions, setShowMyContributions] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    target: "",
    deadline: "",
    image: ""
  });

  // connect wallet
  const connectWallet = async () => {
    const [acc] = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(acc);
  };

  // load campaigns
  const loadCampaigns = async () => {
    const contract = await getContract();
    const data = await contract.getCampaigns();
    setCampaigns(data);
    
    // load donators for each campaign
    const donatorsMap = {};
    for (let i = 0; i < data.length; i++) {
      try {
        const [addresses, amounts] = await contract.getDonators(i);
        donatorsMap[i] = addresses.map((addr, index) => ({
          address: addr,
          amount: ethers.formatEther(amounts[index])
        }));
      } catch (error) {
        console.log("Error loading donators for campaign " + i);
      }
    }
    setDonators(donatorsMap);
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  // create campaign
  const createCampaign = async (e) => {
    e.preventDefault();
    const contract = await getContract();
    const tx = await contract.createCampaign(
      form.title,
      form.description,
      ethers.parseEther(form.target),
      Math.floor(new Date(form.deadline).getTime() / 1000),
      form.image
    );
    await tx.wait();
    alert("Campaign created!");
    loadCampaigns();
  };

  // donate
  const donate = async (id, amount) => {
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert("❌ Please enter a valid donation amount!");
      return;
    }
    
    try {
      const contract = await getContract();
      const tx = await contract.donateToCampaign(id, { value: ethers.parseEther(amount) });
      await tx.wait();
      alert("✅ Donation successful!");
      loadCampaigns();
    } catch (error) {
      alert("❌ Donation failed: " + error.message);
    }
  };

  // withdraw
  const withdraw = async (id) => {
    const campaign = campaigns[id];
    
    // Check if target is reached
    const amountCollected = Number(campaign.amountCollected);
    const target = Number(campaign.target);
    
    if (amountCollected < target) {
      alert("❌ Target amount not reached! You cannot withdraw funds yet.");
      return;
    }
    
    // Check if owner
    if (campaign.owner.toLowerCase() !== account.toLowerCase()) {
      alert("❌ Only campaign owner can withdraw funds!");
      return;
    }
    
    try {
      const contract = await getContract();
      const tx = await contract.withdrawFunds(id);
      await tx.wait();
      alert("✅ Funds withdrawn successfully!");
      loadCampaigns();
    } catch (error) {
      alert("❌ Withdrawal failed: " + error.message);
    }
  };

  // refund
  const refund = async (id) => {
    try {
      const contract = await getContract();
      const tx = await contract.claimRefund(id);
      await tx.wait();
      alert("✅ Refund claimed successfully!");
      loadCampaigns();
    } catch (error) {
      alert("❌ Refund failed: " + error.message);
    }
  };

  // remove campaign from frontend
  const removeCampaign = (id) => {
    if (window.confirm("Are you sure you want to remove this campaign from view?")) {
      setCampaigns(campaigns.filter((_, index) => index !== id));
      alert("Campaign removed from view!");
    }
  };

  return (
    <Router>
      <div style={{ padding: "20px" }}>
        <h1>CrowdFunding DApp</h1>

        {!account ? (
          <button onClick={connectWallet}>Connect Wallet</button>
        ) : (
          <div>
            <p>Connected: {account}</p>
            {/* Link to MyContributions page */}
            <Link to="/my-contributions">
              <button style={{ marginLeft: "10px", backgroundColor: "#667eea", color: "white", padding: "10px 20px", border: "none", borderRadius: "5px", cursor: "pointer" }}>
                👤 My Contributions
              </button>
            </Link>
          </div>
        )}

        <Routes>
          {/* Main Campaign page */}
          <Route path="/" element={
            <>
              <h2>Create Campaign</h2>
              <form onSubmit={createCampaign}>
                <input placeholder="Title" onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <input placeholder="Description" onChange={(e) => setForm({ ...form, description: e.target.value })} />
                <input placeholder="Target (ETH)" onChange={(e) => setForm({ ...form, target: e.target.value })} />
                <input type="date" onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                <input placeholder="Image URL" onChange={(e) => setForm({ ...form, image: e.target.value })} />
                <button type="submit">Create</button>
              </form>

              <h2>All Campaigns</h2>
              {campaigns.map((c, i) => (
                <div key={i} style={{ border: "1px solid #ccc", padding: 10, margin: 10 }}>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                  <p>Target: {ethers.formatEther(c.target)} ETH</p>
                  <p>Collected: {ethers.formatEther(c.amountCollected)} ETH</p>
                  <p>Deadline: {new Date(Number(c.deadline) * 1000).toLocaleString()}</p>
                  <p>Owner: {c.owner}</p>

                  <h4>Donators:</h4>
                  {donators[i] && donators[i].length > 0 ? (
                    <ul style={{ fontSize: "12px", margin: "5px 0" }}>
                      {donators[i].map((d, idx) => (
                        <li key={idx}>
                           {d.address} → {d.amount} ETH
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p style={{ fontSize: "12px", color: "#999" }}>No donators yet</p>
                  )}

                  <div className="campaign-actions">
                    <button onClick={() => donate(i, prompt("Enter donation amount (ETH):"))}>Donate</button>
                    <button onClick={() => withdraw(i)}>Withdraw</button>
                    <button onClick={() => refund(i)}>Claim Refund</button>
                    <button onClick={() => removeCampaign(i)} style={{ backgroundColor: "#ff4444", color: "white", marginLeft: "10px" }}>Remove</button>
                  </div>
                </div>
              ))}
            </>
          } />

          {/* My Contributions page */}
          <Route path="/my-contributions" element={<MyContributions account={account} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;