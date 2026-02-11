'use client';

import React, { useEffect } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

const LogoutPage: React.FC = () => {
    const router = useRouter();
    useEffect(() => {
        signOut().then(() => {
            router.push('/login');
        })
    }, []);

    return null;
};

export default LogoutPage;