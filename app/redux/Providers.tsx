"use client"
import React from 'react';
import { Provider } from 'react-redux';
import store from './store/store';
import type { ReactNode } from 'react';


const Providers = ({ children }: { children: ReactNode }) => {
    return (
        <div>
            <Provider store={store}>
                {children}
            </Provider>
        </div>
    );
};

export default Providers;
