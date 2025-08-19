const fetchSingleContainerStats = async (containerId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/resources/${containerId}`);
      
      if (response.data) {
      // If container data is empty or container is not running
    //    if (response.data.state && response.data.state !== "running") {
    //      return { stopped: true };
    //    }
  
        const cpu = response.data.cpu ? parseFloat(response.data.cpu.replace("%", "")) || 0 : 0;
        const memoryUsed = response.data.memory_used 
          ? parseFloat(response.data.memory_used.replace(/[^\d.]/g, "")) || 0 
          : 0;
        const memoryLimit = response.data.memory_limit 
          ? parseFloat(response.data.memory_limit.replace(/[^\d.]/g, "")) || 0 
          : 0;
        
        return {
          stats: [
            {
              name: response.data.name,
              cpu: cpu,
              memoryUsed: memoryUsed,
              memoryLimit: memoryLimit,
              networkReceived: parseBytes(response.data.network_received),
              networkSent: parseBytes(response.data.network_sent),
              diskRead: parseBytes(response.data.disk_read),
              diskWrite: parseBytes(response.data.disk_write),
              pids: parseInt(response.data.pids) || 0,
              timestamp: new Date().toISOString(),
            },
          ],
        };
      }
    } catch (error) {
      console.error("Error fetching container stats", error);
      return null;
    }
  };
  