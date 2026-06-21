#ifndef DEVICE_IDENTITY_H
#define DEVICE_IDENTITY_H

#include <Arduino.h>
#include "../config/State.h"

class DeviceIdentity {
public:
    void begin();
    
    String getDeviceId() const;
    String getAssignedTransformer() const;
    DeviceState getState() const;
    bool isSimulationMode() const;

    void setAssignedTransformer(String transformerId);
    void setState(DeviceState state);
    void setSimulationMode(bool mode);
    void clearAssignment();

private:
    String _deviceId;
    String _assignedTransformer;
    DeviceState _state;
    bool _simulationMode;
    
    void loadFromNVS();
    void saveToNVS();
};

extern DeviceIdentity identity;

#endif // DEVICE_IDENTITY_H
