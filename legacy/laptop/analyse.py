import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("recordings/fake_jump.csv")

# Work out time difference between rows
df["dt"] = df["time"].diff().fillna(0)

# Velocity
velocity = [0]

for i in range(1, len(df)):
    previous_velocity = velocity[-1]
    acceleration = df.loc[i, "accel_z"]
    dt = df.loc[i, "dt"]

    new_velocity = previous_velocity + acceleration * dt
    velocity.append(new_velocity)

df["velocity_z"] = velocity

# Position
position = [0]

for i in range(1, len(df)):
    previous_position = position[-1]
    velocity_now = df.loc[i, "velocity_z"]
    dt = df.loc[i, "dt"]

    new_position = previous_position + velocity_now * dt
    position.append(new_position)

df["position_z"] = position

# Plot acceleration
plt.figure()
plt.plot(df["time"], df["accel_z"])
plt.title("Linear Acceleration Z")
plt.xlabel("Time (s)")
plt.ylabel("Acceleration (m/s²)")
plt.grid()
plt.show()

# Plot velocity
plt.figure()
plt.plot(df["time"], df["velocity_z"])
plt.title("Estimated Velocity Z")
plt.xlabel("Time (s)")
plt.ylabel("Velocity (m/s)")
plt.grid()
plt.show()

# Plot position
plt.figure()
plt.plot(df["time"], df["position_z"])
plt.title("Estimated Position Z")
plt.xlabel("Time (s)")
plt.ylabel("Position (m)")
plt.grid()
plt.show()

print("\n=== SESSION STATS ===")

max_up_velocity = df["velocity_z"].max()
max_down_velocity = df["velocity_z"].min()

max_height = df["position_z"].max()
min_height = df["position_z"].min()

print(f"Max Upward Velocity: {max_up_velocity:.3f} m/s")
print(f"Max Downward Velocity: {max_down_velocity:.3f} m/s")
print(f"Max Height: {max_height:.3f} m")
print(f"Lowest Position: {min_height:.3f} m")

